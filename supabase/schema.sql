-- Run this once in Supabase Dashboard → SQL Editor.
-- Each record belongs to one authenticated user; RLS is the actual security boundary.
create table if not exists public.trades (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.strategies (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.balance_adjustments (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.trades enable row level security;
alter table public.strategies enable row level security;
alter table public.balance_adjustments enable row level security;

grant select, insert, update, delete on public.trades to authenticated;
grant select, insert, update, delete on public.strategies to authenticated;
grant select, insert, update, delete on public.balance_adjustments to authenticated;

create policy "Users manage their own trades"
  on public.trades for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own strategies"
  on public.strategies for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own balance adjustments"
  on public.balance_adjustments for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create index if not exists trades_user_updated_at_idx on public.trades (user_id, updated_at desc);
create index if not exists strategies_user_updated_at_idx on public.strategies (user_id, updated_at desc);
create index if not exists adjustments_user_updated_at_idx on public.balance_adjustments (user_id, updated_at desc);
