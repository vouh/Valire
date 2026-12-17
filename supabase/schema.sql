-- Valire admin schema
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'user',
  avatar_url text,
  must_change_password boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists must_change_password boolean not null default false;
alter table public.profiles drop constraint if exists profiles_role_check;
update public.profiles
set role = 'super_admin'
where role = 'admin'
  and not exists (select 1 from public.profiles where role = 'super_admin');
alter table public.profiles add constraint profiles_role_check check (role in ('user', 'admin', 'super_admin'));

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  tagline text,
  website text,
  image_url text,
  status text not null default 'active' check (status in ('active', 'coming_soon', 'archived')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(new.raw_app_meta_data->>'provisioned_by_super_admin', 'false') <> 'true' then
    raise exception 'Self-service account creation is disabled. Contact a super admin.';
  end if;

  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'user'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, public.profiles.full_name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'super_admin')
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'super_admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.companies enable row level security;

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_super_admin_update" on public.profiles;
create policy "profiles_super_admin_update"
  on public.profiles for update
  using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "companies_public_read" on public.companies;
create policy "companies_public_read"
  on public.companies for select
  using (true);

drop policy if exists "companies_admin_write" on public.companies;
drop policy if exists "companies_admin_insert" on public.companies;
create policy "companies_admin_insert"
  on public.companies for insert
  with check (public.is_admin());

drop policy if exists "companies_admin_update" on public.companies;
create policy "companies_admin_update"
  on public.companies for update
  using (public.is_admin());

drop policy if exists "companies_admin_delete" on public.companies;
create policy "companies_admin_delete"
  on public.companies for delete
  using (public.is_admin());

insert into public.companies (name, slug, tagline, website, image_url, status, sort_order)
values
  (
    'Kelmon Fashion',
    'kelmon-fashion',
    'Craft, presence, and modern luxury.',
    'https://kelmonfashion.com',
    '/images/products/kelmon-products.jpg',
    'active',
    1
  ),
  (
    'Spectre Tech Limited',
    'spectre-tech',
    'Technology with precision and foresight.',
    'https://spectretechltd.com',
    '/images/products/spectre-products.jpg',
    'active',
    2
  ),
  (
    'Venture One',
    'venture-one',
    'A Valire Group company in development.',
    null,
    '/images/people/stock-team-workshop.jpg',
    'coming_soon',
    10
  ),
  (
    'Venture Two',
    'venture-two',
    'Building toward the next chapter.',
    null,
    '/images/people/africa-skyline.jpg',
    'coming_soon',
    11
  ),
  (
    'Venture Three',
    'venture-three',
    'On the horizon for Valire Group.',
    null,
    '/images/people/stock-diverse-team.jpg',
    'coming_soon',
    12
  )
on conflict (slug) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  website = excluded.website,
  image_url = excluded.image_url,
  status = excluded.status,
  sort_order = excluded.sort_order,
  updated_at = now();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-avatars', 'profile-avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('company-images', 'company-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
