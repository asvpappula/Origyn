-- Per-user key/value state (project list + editor docs), RLS-scoped.
-- The app persists each Zustand store as one row here, keyed by store name.
-- Row-level security guarantees a user can only ever touch their own rows.

create table if not exists public.user_state (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key text not null,
  value jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.user_state enable row level security;

drop policy if exists "user_state_select" on public.user_state;
drop policy if exists "user_state_insert" on public.user_state;
drop policy if exists "user_state_update" on public.user_state;
drop policy if exists "user_state_delete" on public.user_state;

create policy "user_state_select" on public.user_state
  for select using (auth.uid() = user_id);
create policy "user_state_insert" on public.user_state
  for insert with check (auth.uid() = user_id);
create policy "user_state_update" on public.user_state
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user_state_delete" on public.user_state
  for delete using (auth.uid() = user_id);
