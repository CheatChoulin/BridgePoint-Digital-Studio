create table public.user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  profile jsonb not null default '{}',
  favorites jsonb not null default '[]',
  updated_at timestamptz not null default now()
);
create table public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null,
  created_at timestamptz not null default now()
);
alter table public.user_data enable row level security;
alter table public.subscriptions enable row level security;

create policy "own data" on public.user_data for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- Read only: people must not be able to give themselves a plan.
create policy "read own plan" on public.subscriptions for select to authenticated
  using (auth.uid() = user_id);

grant select, insert, update on public.user_data to authenticated;
grant select on public.subscriptions to authenticated;
