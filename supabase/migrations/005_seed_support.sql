-- 005_seed_support.sql: Shared stock movement core and service-role batch seed helper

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
		now()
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
			coalesce((v_item ->> 'created_at')::timestamptz, now())
		);
		v_count := v_count + 1;
	end loop;

	return v_count;
end;
$$;

revoke all on function public.record_stock_movement_core(uuid, text, numeric, text, text, text, uuid, timestamptz) from public, anon, authenticated;
revoke all on function public.seed_stock_movements_batch(jsonb) from public, anon, authenticated;
grant execute on function public.seed_stock_movements_batch(jsonb) to service_role;
revoke all on function public.record_stock_movement(uuid, text, numeric, text, text, text) from public, anon;
grant execute on function public.record_stock_movement(uuid, text, numeric, text, text, text) to authenticated;
