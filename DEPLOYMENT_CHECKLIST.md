# Deployment Checklist

Complete these steps to fully deploy Nejtrip to Vercel with Supabase:

## ✅ Pre-Deployment (Already Done)
- [x] Application deployed to Vercel
- [x] Supabase project created
- [x] Environment variables prepared in `.env.local`
- [x] Database SQL setup file created: `supabase/00_SETUP_COMPLETE.sql`

## 📋 Post-Deployment Steps (TODO)

### 1. Vercel Environment Variables
**Status: [ ]**

- [ ] Go to https://vercel.com → Your Project → Settings → Environment Variables
- [ ] Add `VITE_SUPABASE_URL`: `https://britgszpwwesssulmpta.supabase.co`
- [ ] Add `VITE_SUPABASE_ANON_KEY`: (copy from `.env.local`)
- [ ] Save changes

### 2. Supabase Database Setup
**Status: [ ]**

- [ ] Go to https://app.supabase.com → Your Project → SQL Editor
- [ ] Click "New Query"
- [ ] Copy entire file: `supabase/00_SETUP_COMPLETE.sql`
- [ ] Paste into SQL Editor
- [ ] Click "Run"
- [ ] ✓ Confirm no errors (warnings about existing tables are OK)

### 3. Assign First User as Owner
**Status: [ ]**

- [ ] User logs in via Vercel application first
- [ ] Go to https://app.supabase.com → Authentication → Users
- [ ] Find the user → Copy their `user_id`
- [ ] Go to SQL Editor → New Query
- [ ] Run: `INSERT INTO public.user_roles (user_id, role) VALUES ('<USER_ID>', 'owner');`
- [ ] ✓ Confirm query executed (0 rows affected is OK)

### 4. Redeploy Vercel
**Status: [ ]**

- [ ] Go to https://vercel.com → Your Project → Deployments
- [ ] Find latest deployment → Click "..."
- [ ] Select "Redeploy"
- [ ] Wait for deployment to complete (about 1-2 minutes)

### 5. Test Application
**Status: [ ]**

- [ ] Visit your Vercel deployment URL
- [ ] Click "Login"
- [ ] Sign up with test email
- [ ] ✓ Redirected to dashboard after login
- [ ] ✓ Can see "Kelola Role" button in top bar (if assigned owner role)
- [ ] ✓ Can view Dashboard, Trips, Participants, etc.

## 🔍 Verification Queries (Run in Supabase SQL Editor)

After setup, run these to verify:

```sql
-- Check all tables exist (should show ~15 tables)
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' AND table_type = 'BASE TABLE';

-- Check user roles were assigned (after Step 3)
SELECT * FROM public.user_roles;

-- Check RLS policies are enabled
SELECT tablename, COUNT(*) as policy_count 
FROM pg_policies 
WHERE schemaname = 'public' 
GROUP BY tablename;
```

## 🚨 Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| "Could not find table" error | Re-run `00_SETUP_COMPLETE.sql` in SQL Editor |
| Login page redirects to itself | Check environment variables added to Vercel |
| Can't see "Kelola Role" button | Verify user_id was inserted in Step 3 |
| Application still loading | Redeploy Vercel after environment variables are set |
| "No policy" error | Run `00_SETUP_COMPLETE.sql` again to recreate policies |

## 📞 Support

**Deployment Guide:** Read `DEPLOYMENT_GUIDE.md` for detailed instructions

**Database Setup File:** `supabase/00_SETUP_COMPLETE.sql`

**Environment File:** `.env.local` (local development)

---

**Created:** June 9, 2026  
**Last Updated:** After Vercel Deployment  
**Status:** Ready for Deployment ✅
