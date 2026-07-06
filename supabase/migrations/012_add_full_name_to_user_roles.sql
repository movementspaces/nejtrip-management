-- Add full_name column to user_roles
alter table public.user_roles add column if not exists full_name text;
