-- BYOK AI provider keys. The encrypted key is a server-side secret, so this
-- table has RLS enabled with NO client policies: the browser can never read it
-- directly. All access goes through server routes — the service role reads only
-- safe columns for the UI and decrypts the key exclusively inside server code.

create table if not exists public.user_ai_providers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  encrypted_api_key text not null,
  masked_key text not null,
  default_model text,
  is_default boolean not null default false,
  status text not null default 'connected',
  last_tested_at timestamptz,
  error_message_safe text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, provider)
);

create index if not exists user_ai_providers_user_idx on public.user_ai_providers (user_id);

alter table public.user_ai_providers enable row level security;
-- No policies on purpose: clients have zero direct access (the row holds an
-- encrypted secret). The service role bypasses RLS inside server routes only.
