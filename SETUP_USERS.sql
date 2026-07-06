-- ============================================================================
-- SETUP USERS - Run this in Supabase SQL Editor
-- ============================================================================

-- STEP 1: Clear all existing users and roles (if resetting)
-- ============================================================================
-- Delete all user_roles
DELETE FROM public.user_roles;

-- Delete all auth users (use Supabase Dashboard instead - safer)
-- Note: Use Supabase Authentication Dashboard to delete auth.users


-- STEP 2: Create users via Supabase Dashboard
-- ============================================================================
-- Go to Supabase Dashboard > Authentication > Users
-- Click "Add user" and create these accounts:

-- Account 1:
-- Email: robby@nejtrip.local
-- Password: robby

-- Account 2:
-- Email: fitra@nejtrip.local
-- Password: fitra

-- Account 3:
-- Email: ishmah@nejtrip.local
-- Password: ishmah


-- STEP 3: Get the user_id for each account
-- ============================================================================
-- Run this query to get user IDs:
SELECT id, email FROM auth.users 
WHERE email IN ('robby@nejtrip.local', 'fitra@nejtrip.local', 'ishmah@nejtrip.local')
ORDER BY email;


-- STEP 4: Assign roles (after getting user IDs from step 3)
-- ============================================================================
-- Replace <USER_ID_ROBBY>, <USER_ID_FITRA>, <USER_ID_ISHMAH> with actual IDs from step 3

-- Robby - Owner
INSERT INTO public.user_roles (user_id, role, full_name)
VALUES ('<USER_ID_ROBBY>', 'owner', 'Robby Admin')
ON CONFLICT DO NOTHING;

-- Fitra - Owner
INSERT INTO public.user_roles (user_id, role, full_name)
VALUES ('<USER_ID_FITRA>', 'owner', 'Fitra Admin')
ON CONFLICT DO NOTHING;

-- Ishmah - Admin
INSERT INTO public.user_roles (user_id, role, full_name)
VALUES ('<USER_ID_ISHMAH>', 'admin', 'Ishmah Admin')
ON CONFLICT DO NOTHING;


-- Verify
SELECT ur.user_id, ur.role, ur.full_name, au.email
FROM public.user_roles ur
JOIN auth.users au ON ur.user_id = au.id
ORDER BY au.email;
