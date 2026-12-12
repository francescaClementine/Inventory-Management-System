-- 004_dashboard.sql: Efficient SQL views for dashboard summary, low-stock alerts, and 7-day movements

create or replace view public.dashboard_summary
with (security_invoker = true) as
select
	(
		select count(*)::int
		from public.products
		where not is_archived
	) as total_products,
	(
		select coalesce(sum(current_stock * cost_price), 0)::numeric(14, 2)
		from public.products
		where not is_archived
	) as total_stock_value,
	(
		select count(*)::int
		from public.products
		where not is_archived
			and current_stock <= low_stock_threshold
	) as low_stock_count,
	(
		select coalesce(sum(quantity), 0)::numeric
		from public.stock_movements
		where type = 'out'
			and created_at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc'
	) as today_stock_out;

create or replace view public.dashboard_low_stock
with (security_invoker = true) as
select
	p.id,
	p.name,
	p.sku,
	p.unit,
	p.current_stock,
	p.low_stock_threshold,
	c.name as category_name
from public.products p
left join public.categories c on c.id = p.category_id
where not p.is_archived
	and p.current_stock <= p.low_stock_threshold
order by (p.current_stock - p.low_stock_threshold) asc, p.name asc;

create or replace view public.dashboard_movements_7d
with (security_invoker = true) as
with days as (
	select generate_series(
		(now() at time zone 'utc')::date - 6,
		(now() at time zone 'utc')::date,
		interval '1 day'
	)::date as day
)
select
	d.day,
	coalesce(sum(case when m.type = 'in' then m.quantity else 0 end), 0)::numeric as stock_in,
	coalesce(sum(case when m.type = 'out' then m.quantity else 0 end), 0)::numeric as stock_out
from days d
left join public.stock_movements m
	on (m.created_at at time zone 'utc')::date = d.day
group by d.day
order by d.day asc;

grant select on public.dashboard_summary to authenticated;
grant select on public.dashboard_low_stock to authenticated;
grant select on public.dashboard_movements_7d to authenticated;
