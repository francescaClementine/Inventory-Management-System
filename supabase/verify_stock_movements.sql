-- verify_stock_movements.sql
-- Runs inside a rolled-back transaction and asserts:
-- 1. Negative stock movements are rejected
-- 2. Oldest / earliest use_before batches are deducted first (FEFO)
-- 3. After 20 random movements, products.current_stock matches BOTH stock_movements sum and stock_batches remaining sum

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
	v_use_before date;
	v_i int;
	v_rejected_negative boolean := false;
	v_mismatch_count int;
	v_oldest_rem numeric;
	v_newer_rem numeric;
	v_in_reasons text[] := array['purchase', 'adjustment'];
	v_out_reasons text[] := array['used_in_kitchen', 'wasted', 'returned_to_supplier', 'staff_food', 'adjustment'];
begin
	-- 1. Use an existing profile or create a temporary auth user + profile for this test
	select id into v_user_id from public.profiles limit 1;
	if v_user_id is null then
		v_user_id := gen_random_uuid();
		insert into auth.users (id, email)
		values (v_user_id, 'verify-stock@example.test');
		insert into public.profiles (id, email, role)
		values (v_user_id, 'verify-stock@example.test', 'admin')
		on conflict (id) do nothing;
	end if;

	perform set_config('request.jwt.claim.sub', v_user_id::text, true);
	perform set_config(
		'request.jwt.claims',
		json_build_object('sub', v_user_id::text, 'role', 'authenticated')::text,
		true
	);

	-- 2. Create temporary test category and 3 Kerala kitchen items using updated units
	insert into public.categories (name)
	values ('__verify_cat_' || substr(gen_random_uuid()::text, 1, 8))
	returning id into v_cat_id;

	insert into public.products (name, category_id, unit, cost_price)
	values
		('Verify Matta Rice', v_cat_id, 'kg', 68.00),
		('Verify Coconut Oil', v_cat_id, 'litre', 265.00),
		('Verify Curry Leaves', v_cat_id, 'bunch', 25.00);

	select array_agg(id order by name) into v_product_ids
	from public.products
	where category_id = v_cat_id;

	-- 3. Verify negative stock is rejected
	begin
		perform public.record_stock_movement(v_product_ids[1], 'out', 5, 'used_in_kitchen', 'Should fail', null, null);
	exception when others then
		v_rejected_negative := true;
	end;

	if not v_rejected_negative then
		raise exception 'Expected negative stock movement to be rejected, but it succeeded';
	end if;

	-- 4. Verify FEFO oldest-first batch deduction on Verify Curry Leaves (product #2 alphabetically)
	perform public.record_stock_movement(v_product_ids[2], 'in', 10, 'purchase', 'Older batch', 'Chalai Market', current_date + 1);
	perform public.record_stock_movement(v_product_ids[2], 'in', 10, 'purchase', 'Fresher batch', 'Chalai Market', current_date + 5);
	perform public.record_stock_movement(v_product_ids[2], 'out', 12, 'used_in_kitchen', 'Lunch prep', null, null);

	select remaining_quantity into v_oldest_rem
	from public.stock_batches
	where product_id = v_product_ids[2] and use_before = current_date + 1;

	select remaining_quantity into v_newer_rem
	from public.stock_batches
	where product_id = v_product_ids[2] and use_before = current_date + 5;

	if v_oldest_rem <> 0 or v_newer_rem <> 8 then
		raise exception 'Expected FEFO batches (0, 8), got (%, %)', v_oldest_rem, v_newer_rem;
	end if;

	-- 5. Execute 20 random valid movements across the 3 items (including use_before dates and wasted reason)
	for v_i in 1..20 loop
		v_pid := v_product_ids[1 + floor(random() * 3)::int];
		select current_stock into v_current from public.products where id = v_pid;

		if v_current < 2 or random() < 0.55 then
			v_type := 'in';
			v_qty := round((1 + random() * 20)::numeric, 2);
			v_reason := v_in_reasons[1 + floor(random() * 2)::int];
			v_use_before := case
				when random() < 0.7 then current_date + floor(random() * 7)::int
				else null
			end;
			perform public.record_stock_movement(
				v_pid,
				v_type,
				v_qty,
				v_reason,
				'Verify movement #' || v_i,
				case when v_reason = 'purchase' then 'Palayam Supply' else null end,
				v_use_before
			);
		else
			v_type := 'out';
			v_qty := round(greatest(0.5, random() * v_current)::numeric, 2);
			v_reason := v_out_reasons[1 + floor(random() * 5)::int];
			perform public.record_stock_movement(
				v_pid,
				v_type,
				v_qty,
				v_reason,
				'Verify movement #' || v_i,
				null,
				null
			);
		end if;
	end loop;

	-- 6. Verify all products match BOTH sum of stock_movements AND sum of open stock_batches
	select count(*) into v_mismatch_count
	from public.stock_reconciliation
	where discrepancy <> 0 or batch_discrepancy <> 0;

	if v_mismatch_count > 0 then
		raise exception 'Stock reconciliation failed: % item(s) have ledger or batch discrepancies', v_mismatch_count;
	end if;

	raise notice 'PASSED: 20 random movements + FEFO batch check recorded, negative stock blocked, 0 ledger/batch discrepancies.';
end;
$$;

-- Show reconciliation rows before rollback
select sku, name, current_stock, calculated_stock, discrepancy, batch_remaining_stock, batch_discrepancy
from public.stock_reconciliation
where product_id in (
	select p.id
	from public.products p
	join public.categories c on c.id = p.category_id
	where c.name like '__verify_cat_%'
)
order by name;

rollback;
