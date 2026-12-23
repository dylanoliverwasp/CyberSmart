-- CyberSmart — Anonymous Cross-Device Sync Schema (Supabase / PostgreSQL)
-- No accounts, emails, names, or passwords required.
-- Run this entire script once in your Supabase project:
-- Dashboard -> SQL Editor -> New query -> Paste -> Run

create table if not exists public.cybersmart_sync (
  sync_hash text primary key check (sync_hash ~ '^[0-9a-f]{64}$'),
  state jsonb not null,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security with NO direct table policies.
-- This blocks anyone from listing, browsing, or reading other users' rows directly.
alter table public.cybersmart_sync enable row level security;

-- Lock down direct table access from anon/authenticated roles
revoke all on table public.cybersmart_sync from anon, authenticated;

-- 1. Save / update a single anonymous sync record by its SHA-256 hash
create or replace function public.cs_push_sync(
  p_hash text,
  p_state jsonb
)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated_at timestamptz;
begin
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid sync hash format';
  end if;

  if p_state is null or jsonb_typeof(p_state) <> 'object' then
    raise exception 'Invalid sync state payload';
  end if;

  -- Guard against oversized payloads (~200 KB max; normal CyberSmart state is < 10 KB)
  if pg_column_size(p_state) > 204800 then
    raise exception 'Sync payload exceeds maximum allowed size';
  end if;

  insert into public.cybersmart_sync (sync_hash, state, updated_at)
  values (p_hash, p_state, now())
  on conflict (sync_hash) do update
    set state = excluded.state,
        updated_at = now()
  returning updated_at into v_updated_at;

  return v_updated_at;
end;
$$;

-- 2. Read a single anonymous sync record by exact SHA-256 hash
create or replace function public.cs_pull_sync(
  p_hash text
)
returns table (
  state jsonb,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid sync hash format';
  end if;

  return query
    select s.state, s.updated_at
    from public.cybersmart_sync s
    where s.sync_hash = p_hash
    limit 1;
end;
$$;

-- 3. Permanently delete a single anonymous sync record by exact SHA-256 hash
create or replace function public.cs_delete_sync(
  p_hash text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deleted integer;
begin
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid sync hash format';
  end if;

  delete from public.cybersmart_sync
  where sync_hash = p_hash;

  get diagnostics v_deleted = row_count;
  return v_deleted > 0;
end;
$$;

-- Allow the public anon role to call ONLY these three exact-hash RPC functions
grant execute on function public.cs_push_sync(text, jsonb) to anon, authenticated;
grant execute on function public.cs_pull_sync(text) to anon, authenticated;
grant execute on function public.cs_delete_sync(text) to anon, authenticated;
