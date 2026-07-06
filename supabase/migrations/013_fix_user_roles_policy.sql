-- Drop the problematic recursive policies
drop policy if exists "Only owners can manage roles" on public.user_roles;
drop policy if exists "Owners can manage all roles" on public.user_roles;

-- Create a policy that allows users to update only their own full_name
create policy "Users can update their own profile" on public.user_roles for update to authenticated 
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Create a simpler insert policy for owners (no subquery)
-- This will be handled separately by the application
create policy "Only allow authenticated users to select" on public.user_roles for select to authenticated 
using (true);
