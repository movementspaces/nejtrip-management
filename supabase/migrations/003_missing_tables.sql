-- Migration 003: Create missing tables and add new columns
-- Safe to run — uses IF NOT EXISTS and DO blocks to avoid conflicts

-- 1. Tabel yang mungkin belum ada
create table if not exists public.inventories (
  id uuid primary key default gen_random_uuid(),
  item_name text not null,
  unit_price numeric(14,2) default 0,
  pic text,
  returned_to_profit boolean default false,
  notes text,
  created_at timestamptz default now()
);

create table if not exists public.profit_distributions (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade,
  total_income numeric(14,2) default 0,
  total_expense numeric(14,2) default 0,
  net_profit numeric(14,2) default 0,
  development_fund numeric(14,2) default 0,
  reserve_fund numeric(14,2) default 0,
  emergency_fund numeric(14,2) default 0,
  team_bonus numeric(14,2) default 0,
  owner1_share numeric(14,2) default 0,
  owner2_share numeric(14,2) default 0,
  created_at timestamptz default now()
);

create table if not exists public.evaluations (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade,
  hotel_rating integer check (hotel_rating between 1 and 5),
  transport_rating integer check (transport_rating between 1 and 5),
  tl_rating integer check (tl_rating between 1 and 5),
  documentation_rating integer check (documentation_rating between 1 and 5),
  created_at timestamptz default now()
);

-- 2. Kolom baru di trips (aman jika sudah ada)
alter table public.trips
  add column if not exists trip_type text,
  add column if not exists trip_category text;

-- Hapus kolom lama yang sudah tidak dipakai
alter table public.trips
  drop column if exists planned_expense,
  drop column if exists expected_profit;

-- 3. Enable RLS (idempoten)
alter table public.inventories enable row level security;
alter table public.profit_distributions enable row level security;
alter table public.evaluations enable row level security;

-- 4. Buat policy hanya jika belum ada
do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'inventories'
    and policyname = 'Authenticated users can manage inventories'
  ) then
    execute 'create policy "Authenticated users can manage inventories"
      on public.inventories for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'profit_distributions'
    and policyname = 'Authenticated users can manage profit distributions'
  ) then
    execute 'create policy "Authenticated users can manage profit distributions"
      on public.profit_distributions for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'evaluations'
    and policyname = 'Authenticated users can manage evaluations'
  ) then
    execute 'create policy "Authenticated users can manage evaluations"
      on public.evaluations for all to authenticated
      using (true) with check (true)';
  end if;
end $$;
