-- 007_kerala_restaurant.sql: Kerala restaurant units, optional auto-generated SKU, and movement reasons

-- 1. Migrate legacy units safely, replace unit check constraint
do $$
declare
	v_constraint record;
begin
	for v_constraint in
		select conname
		from pg_constraint
		where conrelid = 'public.products'::regclass
			and contype = 'c'
			and pg_get_constraintdef(oid) ilike '%unit%'
	loop
		execute format('alter table public.products drop constraint if exists %I', v_constraint.conname);
	end loop;
end;
$$;

update public.products
set unit = 'pcs'
where unit not in ('kg', 'g', 'litre', 'ml', 'pcs', 'dozen', 'packet', 'bunch')
	or unit is null;

alter table public.products
	add constraint products_unit_check
	check (unit in ('kg', 'g', 'litre', 'ml', 'pcs', 'dozen', 'packet', 'bunch'));

-- 2. Make SKU optional and auto-generated if omitted/blank
alter table public.products
	alter column sku drop not null;

create or replace function public.auto_generate_product_sku()
returns trigger
language plpgsql
as $$
declare
	v_prefix text;
begin
	if new.sku is null or btrim(new.sku) = '' then
		v_prefix := upper(regexp_replace(coalesce(new.name, ''), '[^a-zA-Z0-9]', '', 'g'));
		v_prefix := left(coalesce(nullif(v_prefix, ''), 'ITEM'), 4);
		new.sku := v_prefix || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
	else
		new.sku := btrim(new.sku);
	end if;
	return new;
end;
$$;

drop trigger if exists trg_products_auto_sku on public.products;
create trigger trg_products_auto_sku
before insert or update on public.products
for each row
execute function public.auto_generate_product_sku();

-- 3. Migrate legacy movement reasons safely and replace reason check constraint
do $$
declare
	v_constraint record;
begin
	for v_constraint in
		select conname
		from pg_constraint
		where conrelid = 'public.stock_movements'::regclass
			and contype = 'c'
			and pg_get_constraintdef(oid) ilike '%reason%'
	loop
		execute format('alter table public.stock_movements drop constraint if exists %I', v_constraint.conname);
	end loop;
end;
$$;

update public.stock_movements
set reason = case
	when reason = 'sale' then 'used_in_kitchen'
	when reason = 'damage' then 'wasted'
	when reason = 'return' and type = 'out' then 'returned_to_supplier'
	when reason = 'return' and type = 'in' then 'adjustment'
	when reason in ('purchase', 'used_in_kitchen', 'wasted', 'returned_to_supplier', 'staff_food', 'adjustment') then reason
	else 'adjustment'
end;

alter table public.stock_movements
	add constraint stock_movements_reason_check
	check (reason in ('purchase', 'used_in_kitchen', 'wasted', 'returned_to_supplier', 'staff_food', 'adjustment'));

-- 4. Update shared atomic stock movement function to validate the new reasons
create or replace function public.record_stock_movement_core(
	p_product_id uuid,
	p_type text,
	p_quantity numeric,
	p_reason text,
	p_note text,
	p_supplier text,
	p_created_by uuid,
	p_created_at timestamptz default now()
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

	insert into public.stock_movements (
		product_id,
		type,
		quantity,
		reason,
		note,
		supplier,
		created_by,
		created_at
	)
	values (
		p_product_id,
		p_type,
		p_quantity,
		p_reason,
		v_clean_note,
		v_clean_supplier,
		p_created_by,
		coalesce(p_created_at, now())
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

revoke all on function public.record_stock_movement_core(uuid, text, numeric, text, text, text, uuid, timestamptz) from public, anon, authenticated;
