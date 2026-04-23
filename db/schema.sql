-- SimCare Supabase schema (latest-style, RLS-first)
-- Run in Supabase SQL editor

create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key,
  email text unique,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  status text not null check (status in ('draft', 'generated', 'edited')) default 'draft',
  input_fields jsonb not null check (jsonb_typeof(input_fields) = 'object'),
  generated_output jsonb not null check (jsonb_typeof(generated_output) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.case_generations (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  generation_type text not null,
  model text not null,
  prompt_version text not null,
  latency_ms integer not null check (latency_ms >= 0),
  error text,
  created_at timestamptz not null default now()
);

-- Indexes for common filters, joins, and RLS predicates.
create index if not exists users_created_at_idx on public.users(created_at desc);
create index if not exists cases_user_id_idx on public.cases(user_id);
create index if not exists cases_user_id_updated_at_idx on public.cases(user_id, updated_at desc);
create index if not exists cases_updated_at_idx on public.cases(updated_at desc);
create index if not exists case_generations_case_id_idx on public.case_generations(case_id);
create index if not exists case_generations_user_id_idx on public.case_generations(user_id);
create index if not exists case_generations_user_id_created_at_idx on public.case_generations(user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at
before update on public.users
for each row
execute function public.set_updated_at();

drop trigger if exists cases_set_updated_at on public.cases;
create trigger cases_set_updated_at
before update on public.cases
for each row
execute function public.set_updated_at();

-- RLS is required in exposed schemas.
alter table public.users enable row level security;
alter table public.cases enable row level security;
alter table public.case_generations enable row level security;

-- Force RLS for all non-bypass roles.
alter table public.users force row level security;
alter table public.cases force row level security;
alter table public.case_generations force row level security;

-- Users table policies
drop policy if exists "users_select_own" on public.users;
create policy "users_select_own"
on public.users
for select
to authenticated
using ((select auth.uid()) = id);

drop policy if exists "users_insert_own" on public.users;
create policy "users_insert_own"
on public.users
for insert
to authenticated
with check ((select auth.uid()) = id);

drop policy if exists "users_update_own" on public.users;
create policy "users_update_own"
on public.users
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

-- Cases policies
drop policy if exists "cases_select_own" on public.cases;
create policy "cases_select_own"
on public.cases
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "cases_insert_own" on public.cases;
create policy "cases_insert_own"
on public.cases
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "cases_update_own" on public.cases;
create policy "cases_update_own"
on public.cases
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "cases_delete_own" on public.cases;
create policy "cases_delete_own"
on public.cases
for delete
to authenticated
using ((select auth.uid()) = user_id);

-- Case generation metadata policies
drop policy if exists "case_generations_select_own" on public.case_generations;
create policy "case_generations_select_own"
on public.case_generations
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "case_generations_insert_own" on public.case_generations;
create policy "case_generations_insert_own"
on public.case_generations
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1
    from public.cases c
    where c.id = case_id
      and c.user_id = (select auth.uid())
  )
);

drop policy if exists "case_generations_delete_own" on public.case_generations;
create policy "case_generations_delete_own"
on public.case_generations
for delete
to authenticated
using ((select auth.uid()) = user_id);

-- Service or secret keys can bypass RLS safely on the server.
-- Do not expose secret keys to the browser.
