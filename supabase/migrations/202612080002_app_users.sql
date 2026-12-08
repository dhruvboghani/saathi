-- Simple email + password + name + phone user table (no email verification required)
create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  first_name text not null,
  last_name text not null,
  phone text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

alter table public.app_users enable row level security;

create or replace function public.signup_app_user(
  p_email text,
  p_first_name text,
  p_last_name text,
  p_phone text,
  p_password_hash text
)
returns table (
  id uuid,
  email text,
  first_name text,
  last_name text,
  phone text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  insert into public.app_users (email, first_name, last_name, phone, password_hash)
  values (lower(trim(p_email)), trim(p_first_name), trim(p_last_name), trim(p_phone), p_password_hash)
  returning app_users.id, app_users.email, app_users.first_name, app_users.last_name, app_users.phone;
end;
$$;

create or replace function public.get_app_user_by_email(p_email text)
returns table (
  id uuid,
  email text,
  first_name text,
  last_name text,
  phone text,
  password_hash text
)
language sql
security definer
set search_path = public
as $$
  select id, email, first_name, last_name, phone, password_hash
  from public.app_users
  where email = lower(trim(p_email))
  limit 1;
$$;

create or replace function public.get_app_user_by_id(p_id uuid)
returns table (
  id uuid,
  email text,
  first_name text,
  last_name text,
  phone text
)
language sql
security definer
set search_path = public
as $$
  select id, email, first_name, last_name, phone
  from public.app_users
  where id = p_id
  limit 1;
$$;
