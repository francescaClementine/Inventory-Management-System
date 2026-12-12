-- 002_products.sql: Categories, Products, Indexes, RLS, and Storage Bucket

create table if not exists public.categories (
	id uuid primary key default gen_random_uuid(),
	name text not null unique,
	created_at timestamptz not null default now()
);

create table if not exists public.products (
	id uuid primary key default gen_random_uuid(),
	name text not null,
	sku text not null unique,
	category_id uuid not null references public.categories(id) on delete restrict,
	unit text not null check (unit in ('pcs', 'kg', 'm')),
	cost_price numeric(12, 2) not null default 0 check (cost_price >= 0),
	selling_price numeric(12, 2) not null default 0 check (selling_price >= 0),
	current_stock numeric not null default 0,
	low_stock_threshold numeric not null default 0 check (low_stock_threshold >= 0),
	supplier text null,
	image_url text null,
	is_archived boolean not null default false,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create index if not exists idx_products_sku on public.products (sku);
create index if not exists idx_products_name on public.products (name);
create index if not exists idx_products_category_id on public.products (category_id);

create or replace function public.set_products_updated_at()
returns trigger
language plpgsql
as $$
begin
	new.updated_at = now();
	return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row
execute function public.set_products_updated_at();

alter table public.categories enable row level security;
alter table public.products enable row level security;

-- Categories RLS: authenticated read, admin write
drop policy if exists "Authenticated users can read categories" on public.categories;
create policy "Authenticated users can read categories"
on public.categories
for select
to authenticated
using (true);

drop policy if exists "Admins can insert categories" on public.categories;
create policy "Admins can insert categories"
on public.categories
for insert
to authenticated
with check (
	exists (
		select 1 from public.profiles
		where id = auth.uid() and role = 'admin'
	)
);

drop policy if exists "Admins can update categories" on public.categories;
create policy "Admins can update categories"
on public.categories
for update
to authenticated
using (
	exists (
		select 1 from public.profiles
		where id = auth.uid() and role = 'admin'
	)
)
with check (
	exists (
		select 1 from public.profiles
		where id = auth.uid() and role = 'admin'
	)
);

drop policy if exists "Admins can delete categories" on public.categories;
create policy "Admins can delete categories"
on public.categories
for delete
to authenticated
using (
	exists (
		select 1 from public.profiles
		where id = auth.uid() and role = 'admin'
	)
);

-- Products RLS: authenticated read, admin write
drop policy if exists "Authenticated users can read products" on public.products;
create policy "Authenticated users can read products"
on public.products
for select
to authenticated
using (true);

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
on public.products
for insert
to authenticated
with check (
	exists (
		select 1 from public.profiles
		where id = auth.uid() and role = 'admin'
	)
);

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
on public.products
for update
to authenticated
using (
	exists (
		select 1 from public.profiles
		where id = auth.uid() and role = 'admin'
	)
)
with check (
	exists (
		select 1 from public.profiles
		where id = auth.uid() and role = 'admin'
	)
);

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
on public.products
for delete
to authenticated
using (
	exists (
		select 1 from public.profiles
		where id = auth.uid() and role = 'admin'
	)
);

-- Storage bucket for optional product images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read access for product images" on storage.objects;
create policy "Public read access for product images"
on storage.objects
for select
to public
using (bucket_id = 'product-images');

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
on storage.objects
for insert
to authenticated
with check (
	bucket_id = 'product-images'
	and exists (
		select 1 from public.profiles
		where id = auth.uid() and role = 'admin'
	)
);

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
on storage.objects
for update
to authenticated
using (
	bucket_id = 'product-images'
	and exists (
		select 1 from public.profiles
		where id = auth.uid() and role = 'admin'
	)
);

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
on storage.objects
for delete
to authenticated
using (
	bucket_id = 'product-images'
	and exists (
		select 1 from public.profiles
		where id = auth.uid() and role = 'admin'
	)
);
