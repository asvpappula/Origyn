-- Per-user billing + credit usage. Users can READ their own row (for the meter)
-- but cannot write it — only the server (service role) updates usage/plan, so
-- credits can't be reset client-side.

create table if not exists public.user_billing (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free',
  status text not null default 'active',
  credits_used integer not null default 0,
  period_start timestamptz not null default now(),
  stripe_customer_id text,
  stripe_subscription_id text,
  updated_at timestamptz not null default now()
);

alter table public.user_billing enable row level security;

drop policy if exists "user_billing_select_own" on public.user_billing;
create policy "user_billing_select_own" on public.user_billing
  for select using (auth.uid() = user_id);
-- No insert/update/delete policies: writes happen only via the service role.
