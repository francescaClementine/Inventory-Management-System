-- 008_perishables.sql: Perishable use-before dates, FEFO stock batches, expiring alerts view, and batch-aware ledger functions

-- 1. Optional use-before date on stock_movements
alter table public.stock_movements
	add column if not exists use_before date null;

create index if not exists idx_stock_movements_use_before
	on public.stock_movements (use_before)
	where use_before is not null;

-- 2. Batches table (maintained strictly by record_stock_movement_core)
create table if not exists public.stock_batches (
	id uuid primary key default gen_random_uuid(),
	product_id uuid not null references public.products(id) on delete cascade,
	movement_id uuid not null unique references public.stock_movements(id) on delete cascade,
	initial_quantity numeric not null check (initial_quantity > 0),
	remaining_quantity numeric not null check (remaining_quantity >= 0),
	use_before date null,
	supplier text null,
	received_at timestamptz not null default now(),
	created_at timestamptz not null default now()
);

create index if not exists idx_stock_batches_fefo
	on public.stock_batches (product_id, use_before asc nulls last, received_at asc, created_at asc)
	where remaining_quantity > 0;

alter table public.stock_batches enable row level security;

drop policy if exists "Admin and staff can read stock batches" on public.stock_batches;
create policy "Admin and staff can read stock batches"
on public.stock_batches
for select
to authenticated
using (
	exists (
		select 1 from public.profiles
		where id = auth.uid() and role in ('admin', 'staff')
	)
);

revoke insert, update, delete on public.stock_batches from anon, authenticated;
grant select on public.stock_batches to authenticated;
grant all privileges on table public.stock_batches to service_role;

-- 3. Backfill batches cleanly from any existing stock_movements (oldest / earliest expiry deducted first)
do $$
declare
	v_prod record;
	v_in record;
	v_out_rem numeric;
	v_consume numeric;
	v_rem numeric;
begin
	for v_prod in
		select distinct m.product_id as id
		from public.stock_movements m
		where not exists (
			select 1 from public.stock_batches b where b.product_id = m.product_id
		)
	loop
		select coalesce(sum(quantity), 0)
		into v_out_rem
		from public.stock_movements
		where product_id = v_prod.id and type = 'out';

		for v_in in
			select id, quantity, use_before, supplier, created_at
			from public.stock_movements
			where product_id = v_prod.id and type = 'in'
			order by use_before asc nulls last, created_at asc, id asc
		loop
			v_consume := least(v_in.quantity, v_out_rem);
			v_rem := v_in.quantity - v_consume;
			v_out_rem := v_out_rem - v_consume;

			insert into public.stock_batches (
				product_id,
				movement_id,
				initial_quantity,
				remaining_quantity,
				use_before,
				supplier,
				received_at,
				created_at
			)
			values (
				v_prod.id,
				v_in.id,
				v_in.quantity,
				v_rem,
				v_in.use_before,
				v_in.supplier,
				v_in.created_at,
				v_in.created_at
			)
			on conflict (movement_id) do nothing;
		end loop;
	end loop;
end;
$$;

-- 4. Drop old overloaded signatures before creating updated batch-aware RPCs
drop function if exists public.record_stock_movement(uuid, text, numeric, text, text, text);
drop function if exists public.record_stock_movement_core(uuid, text, numeric, text, text, text, uuid, timestamptz);

create or replace function public.record_stock_movement_core(
	p_product_id uuid,
	p_type text,
	p_quantity numeric,
	p_reason text,
	p_note text,
	p_supplier text,
	p_created_by uuid,
	p_created_at timestamptz default now(),
	p_use_before date default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
	v_product record;
	v_new_stock numeric;
	v_movement_id uuid;
	v_clean_note text;
	v_clean_supplier text;
	v_eff_created_at timestamptz;
	v_eff_use_before date;
	v_to_deduct numeric;
	v_batch record;
	v_take numeric;
begin
	if p_created_by is null then
		raise exception 'User ID is required to record stock movements'
			using errcode = '42501';
	end if;

	if not exists (
		select 1 from public.profiles
		where id = p_created_by and role in ('admin', 'staff')
	) then
		raise exception 'Only authorized staff or owner users can record stock movements'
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

	if p_reason not in ('purchase', 'used_in_kitchen', 'wasted', 'returned_to_supplier', 'staff_food', 'adjustment') then
		raise exception 'Invalid movement reason: %', p_reason
			using errcode = '22023';
	end if;

	select id, name, current_stock, is_archived
	into v_product
	from public.products
	where id = p_product_id
	for update;

	if not found then
		raise exception 'Item not found'
			using errcode = 'P0002';
	end if;

	if v_product.is_archived then
		raise exception 'Cannot record stock movement for archived item "%"', v_product.name
			using errcode = 'P0001';
	end if;

	if p_type = 'in' then
		v_new_stock := v_product.current_stock + p_quantity;
	else
		v_new_stock := v_product.current_stock - p_quantity;
		if v_new_stock < 0 then
			raise exception 'Not enough stock for "%": available %, requested %',
				v_product.name, v_product.current_stock, p_quantity
				using errcode = 'P0001';
		end if;
	end if;

	v_clean_note := nullif(btrim(coalesce(p_note, '')), '');
	v_clean_supplier := nullif(btrim(coalesce(p_supplier, '')), '');
	v_eff_created_at := coalesce(p_created_at, now());
	v_eff_use_before := case when p_type = 'in' then p_use_before else null end;

	insert into public.stock_movements (
		product_id,
		type,
		quantity,
		reason,
		note,
		supplier,
		created_by,
		created_at,
		use_before
	)
	values (
		p_product_id,
		p_type,
		p_quantity,
		p_reason,
		v_clean_note,
		v_clean_supplier,
		p_created_by,
		v_eff_created_at,
		v_eff_use_before
	)
	returning id into v_movement_id;

	if p_type = 'in' then
		insert into public.stock_batches (
			product_id,
			movement_id,
			initial_quantity,
			remaining_quantity,
			use_before,
			supplier,
			received_at,
			created_at
		)
		values (
			p_product_id,
			v_movement_id,
			p_quantity,
			p_quantity,
			v_eff_use_before,
			v_clean_supplier,
			v_eff_created_at,
			v_eff_created_at
		);
	else
		v_to_deduct := p_quantity;
		for v_batch in
			select id, remaining_quantity
			from public.stock_batches
			where product_id = p_product_id and remaining_quantity > 0
			order by use_before asc nulls last, received_at asc, created_at asc, id asc
			for update
		loop
			exit when v_to_deduct <= 0;
			v_take := least(v_batch.remaining_quantity, v_to_deduct);
			update public.stock_batches
			set remaining_quantity = remaining_quantity - v_take
			where id = v_batch.id;
			v_to_deduct := v_to_deduct - v_take;
		end loop;

		if v_to_deduct > 0 then
			raise exception 'Batch stock mismatch for "%": % remaining unallocated',
				v_product.name, v_to_deduct
				using errcode = 'P0001';
		end if;
	end if;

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
		'use_before', v_eff_use_before,
		'previous_stock', v_product.current_stock,
		'current_stock', v_new_stock
	);
end;
$$;

create or replace function public.record_stock_movement(
	p_product_id uuid,
	p_type text,
	p_quantity numeric,
	p_reason text,
	p_note text default null,
	p_supplier text default null,
	p_use_before date default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
	v_user_id uuid;
begin
	v_user_id := auth.uid();
	if v_user_id is null then
		raise exception 'Authentication required to record stock movements'
			using errcode = '42501';
	end if;

	return public.record_stock_movement_core(
		p_product_id,
		p_type,
		p_quantity,
		p_reason,
		p_note,
		p_supplier,
		v_user_id,
		now(),
		p_use_before
	);
end;
$$;

create or replace function public.seed_stock_movements_batch(p_movements jsonb)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
	v_item jsonb;
	v_count int := 0;
begin
	if p_movements is null or jsonb_typeof(p_movements) <> 'array' then
		raise exception 'p_movements must be a JSON array';
	end if;

	for v_item in select * from jsonb_array_elements(p_movements)
	loop
		perform public.record_stock_movement_core(
			(v_item ->> 'product_id')::uuid,
			v_item ->> 'type',
			(v_item ->> 'quantity')::numeric,
			v_item ->> 'reason',
			v_item ->> 'note',
			v_item ->> 'supplier',
			(v_item ->> 'created_by')::uuid,
			coalesce((v_item ->> 'created_at')::timestamptz, now()),
			nullif(btrim(coalesce(v_item ->> 'use_before', '')), '')::date
		);
		v_count := v_count + 1;
	end loop;

	return v_count;
end;
$$;

revoke all on function public.record_stock_movement_core(uuid, text, numeric, text, text, text, uuid, timestamptz, date) from public, anon, authenticated;
revoke all on function public.seed_stock_movements_batch(jsonb) from public, anon, authenticated;
grant execute on function public.seed_stock_movements_batch(jsonb) to service_role;
revoke all on function public.record_stock_movement(uuid, text, numeric, text, text, text, date) from public, anon;
grant execute on function public.record_stock_movement(uuid, text, numeric, text, text, text, date) to authenticated;

-- 5. Update reconciliation view to verify both ledger sum and batch sum
create or replace view public.stock_reconciliation
with (security_invoker = true) as
with mov_totals as (
	select
		product_id,
		coalesce(
			sum(
				case
					when type = 'in' then quantity
					when type = 'out' then -quantity
					else 0
				end
			),
			0
		) as calculated_stock
	from public.stock_movements
	group by product_id
),
batch_totals as (
	select
		product_id,
		coalesce(sum(remaining_quantity), 0) as batch_remaining_stock
	from public.stock_batches
	group by product_id
)
select
	p.id as product_id,
	p.sku,
	p.name,
	p.unit,
	p.current_stock,
	coalesce(m.calculated_stock, 0) as calculated_stock,
	p.current_stock - coalesce(m.calculated_stock, 0) as discrepancy,
	coalesce(b.batch_remaining_stock, 0) as batch_remaining_stock,
	p.current_stock - coalesce(b.batch_remaining_stock, 0) as batch_discrepancy
from public.products p
left join mov_totals m on m.product_id = p.id
left join batch_totals b on b.product_id = p.id;

grant select on public.stock_reconciliation to authenticated, service_role;

-- 6. Expiring in 2 days dashboard view (batches near or past use_before date)
create or replace view public.dashboard_expiring_batches
with (security_invoker = true) as
select
	b.id as batch_id,
	b.product_id,
	p.name,
	p.unit,
	c.name as category_name,
	b.remaining_quantity,
	b.use_before,
	b.received_at,
	(b.use_before - (now() at time zone 'Asia/Kolkata')::date)::int as days_left
from public.stock_batches b
join public.products p on p.id = b.product_id
left join public.categories c on c.id = p.category_id
where not p.is_archived
	and b.remaining_quantity > 0
	and b.use_before is not null
	and b.use_before <= ((now() at time zone 'Asia/Kolkata')::date + 2)
order by b.use_before asc, b.received_at asc, p.name asc;

grant select on public.dashboard_expiring_batches to authenticated, service_role;
