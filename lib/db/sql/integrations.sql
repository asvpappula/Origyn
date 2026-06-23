-- Connector hub: connections (status, non-secret account info), credentials
-- (encrypted secrets — server-only), and an audit trail. A connector counts as
-- "connected" only after the server verifies it with a real API call and writes
-- the result here; the UI reads status straight from these rows.

create table if not exists public.integration_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  status text not null default 'not_connected',
  connection_method text,
  external_account_id text,
  external_account_name text,
  scopes text[],
  last_verified_at timestamptz,
  error_message_safe text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, provider)
);

create table if not exists public.integration_credentials (
  id uuid primary key default gen_random_uuid(),
  connection_id uuid not null references public.integration_connections(id) on delete cascade,
  encrypted_secret text not null,
  masked_secret text not null,
  credential_type text not null default 'api_key',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (connection_id)
);

create table if not exists public.integration_audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  connection_id uuid references public.integration_connections(id) on delete set null,
  provider text not null,
  action text not null,
  status text not null,
  safe_message text,
  created_at timestamptz not null default now()
);

create index if not exists integration_connections_user_idx on public.integration_connections (user_id);
create index if not exists integration_audit_user_idx on public.integration_audit_logs (user_id);

alter table public.integration_connections enable row level security;
alter table public.integration_credentials enable row level security;
alter table public.integration_audit_logs enable row level security;

-- Connections + audit hold no secrets, so users may read their own.
drop policy if exists "ic_select_own" on public.integration_connections;
create policy "ic_select_own" on public.integration_connections
  for select using (auth.uid() = user_id);

drop policy if exists "ial_select_own" on public.integration_audit_logs;
create policy "ial_select_own" on public.integration_audit_logs
  for select using (auth.uid() = user_id);

-- Credentials hold encrypted secrets: NO client policy → service role only.
-- All inserts/updates/deletes everywhere also go through the service role.
