-- 006_grants.sql: Explicit schema, table, view, and function grants for service_role and authenticated
-- Fixes "permission denied for table ..." when default privileges did not grant public table access.

grant usage on schema public to anon, authenticated, service_role;

-- Service role: full access for seeding, admin reset endpoint, and verification
grant all privileges on table public.profiles to service_role;
grant all privileges on table public.categories to service_role;
grant all privileges on table public.products to service_role;
grant all privileges on table public.stock_movements to service_role;

grant select on public.stock_reconciliation to service_role;
grant select on public.dashboard_summary to service_role;
grant select on public.dashboard_low_stock to service_role;
grant select on public.dashboard_movements_7d to service_role;

grant execute on function public.seed_stock_movements_batch(jsonb) to service_role;

-- Authenticated users (RLS policies still enforce admin vs staff permissions)
grant select on public.profiles to authenticated;
grant update (email, full_name) on public.profiles to authenticated;

grant select, insert, update, delete on public.categories to authenticated;

-- Products: allow read/delete and non-stock columns only (current_stock stays protected)
revoke insert, update on public.products from anon, authenticated;
grant select, delete on public.products to authenticated;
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

-- Stock movements: read-only table access for authenticated; writes go through record_stock_movement()
revoke insert, update, delete on public.stock_movements from anon, authenticated;
grant select on public.stock_movements to authenticated;
grant execute on function public.record_stock_movement(uuid, text, numeric, text, text, text) to authenticated;

-- Views (security_invoker = true)
grant select on public.stock_reconciliation to authenticated;
grant select on public.dashboard_summary to authenticated;
grant select on public.dashboard_low_stock to authenticated;
grant select on public.dashboard_movements_7d to authenticated;
