-- 001_profiles.sql: User profiles, role enum check, RLS, and auth signup trigger

create table if not exists public.profiles (
	id uuid primary key references auth.users(id) on delete cascade,
	email text not null,
	full_name text null,
	role text not null default 'staff' check (role in ('admin', 'staff')),
	created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Authenticated users can read profiles" on public.profiles;
create policy "Authenticated users can read profiles"
on public.profiles
for select
to authenticated
using (true);

drop policy if exists "Users can update own non-role profile fields" on public.profiles;
create policy "Users can update own non-role profile fields"
on public.profiles
for update
to authenticated
using (id = auth.uid())
with check (
	id = auth.uid()
	and role = (select p.role from public.profiles p where p.id = auth.uid())
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
	v_role text;
begin
	v_role := coalesce(new.raw_app_meta_data ->> 'role', 'staff');
	if v_role not in ('admin', 'staff') then
		v_role := 'staff';
	end if;

	insert into public.profiles (id, email, full_name, role)
	values (
		new.id,
		coalesce(new.email, ''),
		nullif(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
		v_role
	)
	on conflict (id) do update
	set
		email = excluded.email,
		full_name = coalesce(excluded.full_name, public.profiles.full_name);

	return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();
