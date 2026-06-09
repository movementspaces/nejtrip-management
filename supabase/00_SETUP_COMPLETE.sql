-- NEJTRIP DATABASE SETUP
-- Run this complete file in Supabase SQL Editor to set up all tables and policies

create extension if not exists "pgcrypto";

-- ============================================================================
-- CORE TABLES
-- ============================================================================

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  trip_type text,
  trip_category text,
  trip_code text unique not null,
  trip_name text not null,
  start_date date,
  end_date date,
  quota integer default 0 check (quota >= 0),
  package_price numeric(14,2) default 0 check (package_price >= 0),
  transport_included boolean default false,
  meeting_point text,
  status text default 'Perencanaan',
  created_at timestamptz default now()
);

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade,
  full_name text not null,
  id_number text,
  phone text,
  city text,
  payment_status text default 'unpaid',
  payment_deadline date,
  wa_group_joined boolean default false,
  trip_status text default 'registered',
  created_at timestamptz default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid references public.participants(id) on delete cascade,
  payment_type text,
  amount numeric(14,2) default 0 check (amount >= 0),
  payment_method text,
  payment_date date,
  proof_url text,
  created_at timestamptz default now()
);

create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid references public.participants(id) on delete cascade,
  reminder_type text,
  reminder_date date,
  sent_at timestamptz,
  status text default 'scheduled',
  wa_link text,
  created_at timestamptz default now()
);

create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  vendor_name text not null,
  vendor_type text,
  contact_person text,
  phone text,
  price numeric(14,2) default 0 check (price >= 0),
  created_at timestamptz default now()
);

create table if not exists public.trip_transports (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade,
  vendor_id uuid references public.vendors(id) on delete set null,
  transport_type text,
  provider text,
  route text,
  included boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.participant_transports (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid references public.participants(id) on delete cascade,
  trip_transport_id uuid references public.trip_transports(id) on delete cascade,
  ticket_number text,
  ticket_file text,
  ticket_status text default 'pending',
  created_at timestamptz default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade,
  vendor_id uuid references public.vendors(id) on delete set null,
  expense_category text,
  amount numeric(14,2) default 0 check (amount >= 0),
  expense_date date,
  notes text,
  external_item boolean default false,
  receipt_url text,
  created_at timestamptz default now()
);

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  position text,
  bonus numeric(14,2) default 0,
  phone text,
  email text,
  created_at timestamptz default now()
);

create table if not exists public.trip_crews (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete set null,
  role text,
  fee numeric(14,2) default 0 check (fee >= 0),
  created_at timestamptz default now()
);

create table if not exists public.itineraries (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade,
  day_number integer not null default 1 check (day_number > 0),
  activity_time time,
  activity_title text not null,
  notes text,
  created_at timestamptz default now()
);

create table if not exists public.evaluations (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade,
  hotel_rating integer check (hotel_rating between 1 and 5),
  transport_rating integer check (transport_rating between 1 and 5),
  tl_rating integer check (tl_rating between 1 and 5),
  documentation_rating integer check (documentation_rating between 1 and 5),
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

create table if not exists public.inventories (
  id uuid primary key default gen_random_uuid(),
  item_name text not null,
  unit_price numeric(14,2) default 0 check (unit_price >= 0),
  pic text,
  returned_to_profit boolean default false,
  notes text,
  created_at timestamptz default now()
);

-- ============================================================================
-- ROLE MANAGEMENT TABLE
-- ============================================================================

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin')),
  created_at timestamptz default now(),
  unique(user_id)
);

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================================================

alter table public.trips enable row level security;
alter table public.participants enable row level security;
alter table public.payments enable row level security;
alter table public.follow_ups enable row level security;
alter table public.vendors enable row level security;
alter table public.trip_transports enable row level security;
alter table public.participant_transports enable row level security;
alter table public.expenses enable row level security;
alter table public.employees enable row level security;
alter table public.trip_crews enable row level security;
alter table public.itineraries enable row level security;
alter table public.evaluations enable row level security;
alter table public.profit_distributions enable row level security;
alter table public.inventories enable row level security;
alter table public.user_roles enable row level security;

-- ============================================================================
-- CREATE POLICIES
-- ============================================================================

-- Authenticated users can manage most tables
do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'trips' and policyname = 'Authenticated users can manage trips'
  ) then
    execute 'create policy "Authenticated users can manage trips"
      on public.trips for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'participants' and policyname = 'Authenticated users can manage participants'
  ) then
    execute 'create policy "Authenticated users can manage participants"
      on public.participants for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'payments' and policyname = 'Authenticated users can manage payments'
  ) then
    execute 'create policy "Authenticated users can manage payments"
      on public.payments for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'follow_ups' and policyname = 'Authenticated users can manage follow ups'
  ) then
    execute 'create policy "Authenticated users can manage follow ups"
      on public.follow_ups for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'vendors' and policyname = 'Authenticated users can manage vendors'
  ) then
    execute 'create policy "Authenticated users can manage vendors"
      on public.vendors for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'trip_transports' and policyname = 'Authenticated users can manage trip transports'
  ) then
    execute 'create policy "Authenticated users can manage trip transports"
      on public.trip_transports for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'participant_transports' and policyname = 'Authenticated users can manage participant transports'
  ) then
    execute 'create policy "Authenticated users can manage participant transports"
      on public.participant_transports for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'expenses' and policyname = 'Authenticated users can manage expenses'
  ) then
    execute 'create policy "Authenticated users can manage expenses"
      on public.expenses for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'employees' and policyname = 'Authenticated users can manage employees'
  ) then
    execute 'create policy "Authenticated users can manage employees"
      on public.employees for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'trip_crews' and policyname = 'Authenticated users can manage trip crews'
  ) then
    execute 'create policy "Authenticated users can manage trip crews"
      on public.trip_crews for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'itineraries' and policyname = 'Authenticated users can manage itineraries'
  ) then
    execute 'create policy "Authenticated users can manage itineraries"
      on public.itineraries for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'evaluations' and policyname = 'Authenticated users can manage evaluations'
  ) then
    execute 'create policy "Authenticated users can manage evaluations"
      on public.evaluations for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'profit_distributions' and policyname = 'Authenticated users can manage profit distributions'
  ) then
    execute 'create policy "Authenticated users can manage profit distributions"
      on public.profit_distributions for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'inventories' and policyname = 'Authenticated users can manage inventories'
  ) then
    execute 'create policy "Authenticated users can manage inventories"
      on public.inventories for all to authenticated
      using (true) with check (true)';
  end if;
end $$;

-- Role policies
do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'user_roles' and policyname = 'Authenticated users can view roles'
  ) then
    execute 'create policy "Authenticated users can view roles"
      on public.user_roles for select to authenticated
      using (true)';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'user_roles' and policyname = 'Only owners can manage roles'
  ) then
    execute 'create policy "Only owners can manage roles"
      on public.user_roles for all to authenticated
      using (
        exists(
          select 1 from public.user_roles
          where user_id = auth.uid() and role = ''owner''
        )
      )
      with check (
        exists(
          select 1 from public.user_roles
          where user_id = auth.uid() and role = ''owner''
        )
      )';
  end if;
end $$;

-- ============================================================================
-- SETUP INSTRUCTIONS COMPLETE
-- ============================================================================

-- After running this script, you need to:
-- 1. Get the user_id of the first user from Supabase Authentication
-- 2. Assign them the 'owner' role by running:
--    INSERT INTO public.user_roles (user_id, role) VALUES ('<USER_ID>', 'owner');
--
-- To get user IDs, check the auth.users table in Supabase
