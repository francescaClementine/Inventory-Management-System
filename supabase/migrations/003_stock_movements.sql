-- 003_stock_movements.sql: Append-only stock movements, atomic movement RPC, RLS, and reconciliation view

create table if not exists public.stock_movements (
	id uuid primary key default gen_random_uuid(),
	product_id uuid not null references public.products(id) on delete restrict,
	type text not null check (type in ('in', 'out')),
	quantity numeric not null check (quantity > 0),
	reason text not null check (reason in ('purchase', 'sale', 'damage', 'return', 'adjustment')),
	note text null,
	supplier text null,
	created_by uuid not null references public.profiles(id),
	created_at timestamptz not null default now()
);

create index if not exists idx_stock_movements_product_id on public.stock_movements (product_id);
create index if not exists idx_stock_movements_type on public.stock_movements (type);
create index if not exists idx_stock_movements_created_at on public.stock_movements (created_at desc);

-- Protect products.current_stock from direct updates outside record_stock_movement()
create or replace function public.prevent_direct_stock_update()
returns trigger
language plpgsql
as $$
begin
	if new.current_stock is distinct from old.current_stock
		and current_setting('app.allow_stock_update', true) is distinct from 'true' then
		raise exception 'products.current_stock cannot be updated directly; use record_stock_movement()';
	end if;
	return new;
end;
$$;

drop trigger if exists trg_protect_current_stock on public.products;
create trigger trg_protect_current_stock
before update on public.products
for each row
execute function public.prevent_direct_stock_update();

-- Atomic stock movement function (row lock + negative stock guard + audit row + stock update)
create or replace function public.record_stock_movement(
	p_product_id uuid,
	p_type text,
	p_quantity numeric,
	p_reason text,
	p_note text default null,
	p_supplier text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
	v_user_id uuid;
	v_product record;
	v_new_stock numeric;
	v_movement_id uuid;
	v_clean_note text;
	v_clean_supplier text;
begin
	v_user_id := auth.uid();
	if v_user_id is null then
		raise exception 'Authentication required to record stock movements'
			using errcode = '42501';
	end if;

	if not exists (
		select 1 from public.profiles
		where id = v_user_id and role in ('admin', 'staff')
	) then
		raise exception 'Only authorized staff or admin users can record stock movements'
			using errcode = '42501';
	end if;

	if p_type not in ('in', 'out') then
		raise exception 'Invalid movement type: %. Expected "in" or "out".', p_type
			using errcode = '22023';
	end if;

	if p_quantity is null or p_quantity <= 0 then
		raise exception 'Quantity must be greater than 0'
			using errcode = '22023';
	end if;

	if p_reason not in ('purchase', 'sale', 'damage', 'return', 'adjustment') then
		raise exception 'Invalid movement reason: %', p_reason
			using errcode = '22023';
	end if;

	select id, name, current_stock, is_archived
	into v_product
	from public.products
	where id = p_product_id
	for update;

	if not found then
		raise exception 'Product not found'
			using errcode = 'P0002';
	end if;

	if v_product.is_archived then
		raise exception 'Cannot record stock movement for archived product "%"', v_product.name
			using errcode = 'P0001';
	end if;

	if p_type = 'in' then
		v_new_stock := v_product.current_stock + p_quantity;
	else
		v_new_stock := v_product.current_stock - p_quantity;
		if v_new_stock < 0 then
			raise exception 'Insufficient stock for "%": available %, requested %',
				v_product.name, v_product.current_stock, p_quantity
				using errcode = 'P0001';
		end if;
	end if;

	v_clean_note := nullif(btrim(coalesce(p_note, '')), '');
	v_clean_supplier := nullif(btrim(coalesce(p_supplier, '')), '');

	insert into public.stock_movements (
		product_id,
		type,
		quantity,
		reason,
		note,
		supplier,
		created_by
	)
	values (
		p_product_id,
		p_type,
		p_quantity,
		p_reason,
		v_clean_note,
		v_clean_supplier,
		v_user_id
	)
	returning id into v_movement_id;

	perform set_config('app.allow_stock_update', 'true', true);
	update public.products
	set current_stock = v_new_stock
	where id = p_product_id;
	perform set_config('app.allow_stock_update', 'false', true);

	return jsonb_build_object(
		'id', v_movement_id,
		'product_id', p_product_id,
		'type', p_type,
		'quantity', p_quantity,
		'reason', p_reason,
		'previous_stock', v_product.current_stock,
		'current_stock', v_new_stock
	);
end;
$$;

-- RLS & privileges: authenticated users can read history and insert ONLY via record_stock_movement()
alter table public.stock_movements enable row level security;

drop policy if exists "Admin and staff can read stock movements" on public.stock_movements;
create policy "Admin and staff can read stock movements"
on public.stock_movements
for select
to authenticated
using (
	exists (
		select 1 from public.profiles
		where id = auth.uid() and role in ('admin', 'staff')
	)
);

revoke insert, update, delete on public.stock_movements from anon, authenticated;
grant select on public.stock_movements to authenticated;

-- Revoke direct insert/update of products.current_stock for anon/authenticated
revoke insert, update on public.products from anon, authenticated;
grant insert (
	name,
	sku,
	category_id,
	unit,
	cost_price,
	selling_price,
	low_stock_threshold,
	supplier,
	image_url,
	is_archived
) on public.products to authenticated;
grant update (
	name,
	sku,
	category_id,
	unit,
	cost_price,
	selling_price,
	low_stock_threshold,
	supplier,
	image_url,
	is_archived
) on public.products to authenticated;

revoke all on function public.record_stock_movement(uuid, text, numeric, text, text, text) from public, anon;
grant execute on function public.record_stock_movement(uuid, text, numeric, text, text, text) to authenticated;

-- Reconciliation view comparing products.current_stock against the sum of stock_movements
create or replace view public.stock_reconciliation
with (security_invoker = true) as
select
	p.id as product_id,
	p.sku,
	p.name,
	p.unit,
	p.current_stock,
	coalesce(
		sum(
			case
				when m.type = 'in' then m.quantity
				when m.type = 'out' then -m.quantity
				else 0
			end
		),
		0
	) as calculated_stock,
	p.current_stock - coalesce(
		sum(
			case
				when m.type = 'in' then m.quantity
				when m.type = 'out' then -m.quantity
				else 0
			end
		),
		0
	) as discrepancy
from public.products p
left join public.stock_movements m on m.product_id = p.id
group by p.id, p.sku, p.name, p.unit, p.current_stock;

grant select on public.stock_reconciliation to authenticated;
