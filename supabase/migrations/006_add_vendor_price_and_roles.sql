-- Add price column to vendors
alter table public.vendors add column if not exists price numeric(14,2) default 0 check (price >= 0);

-- Create a users role mapping table
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin')),
  created_at timestamptz default now(),
  unique(user_id, role)
);

-- Enable RLS on user_roles
alter table public.user_roles enable row level security;
create policy "Authenticated users can view roles" on public.user_roles for select to authenticated using (true);
create policy "Only owners can manage roles" on public.user_roles for all to authenticated using (
  exists(
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'owner'
  )
) with check (
  exists(
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'owner'
  )
);
