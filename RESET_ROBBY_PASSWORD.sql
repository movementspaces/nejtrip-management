-- ============================================================================
-- RESET ROBBY PASSWORD - Run this in Supabase SQL Editor
-- ============================================================================

-- STEP 1: Get robby's user_id
SELECT id, email FROM auth.users WHERE email = 'robby@nejtrip.local';

-- STEP 2: Copy the user_id from results above, then run this:
-- (Ganti <ROBBY_USER_ID> dengan user_id dari hasil STEP 1)

-- Update password using Supabase's internal function
-- Note: This is a workaround - normally use Supabase Dashboard

-- OPTION A: Delete and recreate (if reset doesn't work)
-- DELETE FROM auth.users WHERE email = 'robby@nejtrip.local';
-- Then create account again in Supabase Dashboard

-- OPTION B: Use Supabase Admin API (recommended via Dashboard)
-- Go to Dashboard > Authentication > Users
-- Click robby@nejtrip.local
-- Click "Reset password" button

-- For SQL-only approach, you need Supabase Admin token
-- This is not recommended and limited in Supabase free tier

-- ============================================================================
-- EASIEST: Just delete robby and get new user_id
-- ============================================================================

-- 1. Check current robby
SELECT id FROM auth.users WHERE email = 'robby@nejtrip.local';

-- 2. Delete robby (this will also cascade to user_roles)
DELETE FROM auth.users WHERE email = 'robby@nejtrip.local';

-- 3. After creating new robby account in Dashboard, get new user_id:
SELECT id, email FROM auth.users WHERE email = 'robby@nejtrip.local';

-- 4. Then assign role again (replace <NEW_ROBBY_USER_ID>):
INSERT INTO public.user_roles (user_id, role, full_name)
VALUES ('<NEW_ROBBY_USER_ID>', 'owner', 'Robby Admin')
ON CONFLICT DO NOTHING;

-- 5. Verify
SELECT ur.user_id, ur.role, ur.full_name, au.email
FROM public.user_roles ur
JOIN auth.users au ON ur.user_id = au.id
WHERE au.email = 'robby@nejtrip.local';
