-- verify_stock_movements.sql
-- Runs 20 random stock movements inside a rolled-back transaction and asserts
-- that products.current_stock matches the sum of stock_movements for all items.

begin;

do $$
declare
	v_user_id uuid;
	v_cat_id uuid;
	v_product_ids uuid[];
	v_pid uuid;
	v_current numeric;
	v_type text;
	v_qty numeric;
	v_reason text;
	v_i int;
	v_rejected_negative boolean := false;
	v_mismatch_count int;
	v_in_reasons text[] := array['purchase', 'return', 'adjustment'];
	v_out_reasons text[] := array['sale', 'damage', 'return'];
begin
	-- 1. Use an existing profile or create a temporary auth user + profile for this test
	select id into v_user_id from public.profiles limit 1;
	if v_user_id is null then
		v_user_id := gen_random_uuid();
		insert into auth.users (id, email)
		values (v_user_id, 'verify-stock@example.test');
		insert into public.profiles (id, role)
		values (v_user_id, 'admin')
		on conflict (id) do nothing;
	end if;

	-- Impersonate that authenticated user for auth.uid()
	perform set_config('request.jwt.claim.sub', v_user_id::text, true);
	perform set_config(
		'request.jwt.claims',
		json_build_object('sub', v_user_id::text, 'role', 'authenticated')::text,
		true
	);

	-- 2. Create temporary test category and 3 test products
	insert into public.categories (name)
	values ('__verify_cat_' || substr(gen_random_uuid()::text, 1, 8))
	returning id into v_cat_id;

	insert into public.products (name, sku, category_id, unit, cost_price, selling_price)
	values
		('Verify Flour 25kg', '__V-FLR-' || substr(gen_random_uuid()::text, 1, 6), v_cat_id, 'kg', 18.00, 30.00),
		('Verify Olive Oil', '__V-OIL-' || substr(gen_random_uuid()::text, 1, 6), v_cat_id, 'pcs', 22.00, 38.00),
		('Verify Parchment Roll', '__V-PRM-' || substr(gen_random_uuid()::text, 1, 6), v_cat_id, 'm', 4.50, 9.00);

	select array_agg(id) into v_product_ids
	from public.products
	where category_id = v_cat_id;

	-- 3. Verify negative stock is rejected
	begin
		perform public.record_stock_movement(v_product_ids[1], 'out', 5, 'sale', 'Should fail', null);
	exception when others then
		v_rejected_negative := true;
	end;

	if not v_rejected_negative then
		raise exception 'Expected negative stock movement to be rejected, but it succeeded';
	end if;

	-- 4. Execute 20 random valid movements across the 3 products
	for v_i in 1..20 loop
		v_pid := v_product_ids[1 + floor(random() * 3)::int];
		select current_stock into v_current from public.products where id = v_pid;

		-- Always stock in if current_stock < 2, otherwise random in/out
		if v_current < 2 or random() < 0.55 then
			v_type := 'in';
			v_qty := round((1 + random() * 20)::numeric, 2);
			v_reason := v_in_reasons[1 + floor(random() * 3)::int];
			perform public.record_stock_movement(
				v_pid,
				v_type,
				v_qty,
				v_reason,
				'Verify movement #' || v_i,
				case when v_reason = 'purchase' then 'Metro Supply' else null end
			);
		else
			v_type := 'out';
			v_qty := round(greatest(0.5, random() * v_current)::numeric, 2);
			v_reason := v_out_reasons[1 + floor(random() * 3)::int];
			perform public.record_stock_movement(
				v_pid,
				v_type,
				v_qty,
				v_reason,
				'Verify movement #' || v_i,
				null
			);
		end if;
	end loop;

	-- 5. Verify all products match sum of movements via stock_reconciliation view
	select count(*) into v_mismatch_count
	from public.stock_reconciliation
	where discrepancy <> 0;

	if v_mismatch_count > 0 then
		raise exception 'Stock reconciliation failed: % product(s) have discrepancies', v_mismatch_count;
	end if;

	raise notice 'PASSED: 20 random movements recorded, negative stock blocked, 0 discrepancies in stock_reconciliation.';
end;
$$;

-- Show reconciliation rows for verification before rollback
select sku, name, current_stock, calculated_stock, discrepancy
from public.stock_reconciliation
where sku like '__V-%'
order by sku;

rollback;
