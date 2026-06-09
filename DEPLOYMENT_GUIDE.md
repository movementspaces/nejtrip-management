# Nejtrip Vercel + Supabase Deployment Guide

This guide will help you complete the deployment setup after deploying to Vercel.

## Prerequisites

- ✅ Application already deployed to Vercel
- ✅ Supabase project created
- ✅ Environment variables ready (see `.env.local`)

## Step 1: Set Up Environment Variables in Vercel

1. Go to [Vercel Dashboard](https://vercel.com) and select your project
2. Navigate to **Settings → Environment Variables**
3. Add the following two variables:

| Name | Value |
|------|-------|
| `VITE_SUPABASE_URL` | `https://britgszpwwesssulmpta.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJyaXRnc3pwd3dlc3NzdWxtcHRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4MzczMDksImV4cCI6MjA5NjQxMzMwOX0.nrYy0BLVfUJBabvoWVw6b5iRzp16DVg68Gksq37nozE` |

4. Click **Save**

## Step 2: Set Up Supabase Database Schema

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project and go to **SQL Editor**
3. Click **+ New Query**
4. Copy the entire contents of `supabase/00_SETUP_COMPLETE.sql` from this project
5. Paste it into the SQL Editor
6. Click **Run** to execute all setup commands

**Expected output:** The script will create all tables, enable RLS, and set up policies. Some warnings about existing tables are normal and safe.

## Step 3: Assign First User as Owner

After the first user logs in:

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Navigate to **Authentication → Users**
3. Find the user who just logged in and copy their `user_id` (UUID format)
4. Go to **SQL Editor** and run this query (replace `<USER_ID>`):

```sql
INSERT INTO public.user_roles (user_id, role) VALUES ('<USER_ID>', 'owner');
```

Example:
```sql
INSERT INTO public.user_roles (user_id, role) VALUES ('d8f6e2c1-7b4a-4d5e-8f3c-9a1b2c3d4e5f', 'owner');
```

## Step 4: Redeploy to Vercel

1. Go to [Vercel Dashboard](https://vercel.com)
2. Select your project
3. Click the **Deployments** tab
4. Find the latest deployment and click the three-dot menu
5. Select **Redeploy**

The app will now have all environment variables and database setup.

## Step 5: Test Login

1. Visit your Vercel deployment URL
2. Click "Login"
3. Sign up with an email address
4. You should be redirected to the dashboard
5. If you're the first user and assigned the owner role (Step 3), you'll see the **"Kelola Role"** button in the top bar

## Troubleshooting

### "Gagal memuat data: Could not find the table..."
- The SQL setup in Step 2 hasn't completed successfully
- Check the SQL Editor for errors
- Re-run the `00_SETUP_COMPLETE.sql` script

### Login not working
- Verify environment variables are set in Vercel
- Check Supabase **Authentication → Providers** is enabled for Email
- Redeploy the application after adding environment variables

### Can't see "Kelola Role" button after login
- User might not be assigned the owner role
- Check Step 3: Make sure the `INSERT` query ran successfully in SQL Editor
- Query `SELECT * FROM public.user_roles;` to verify assignments

### Application still loading data on Vercel
- Wait a few minutes for Vercel to fully deploy
- Check browser console (F12) for any error messages
- Try hard refresh (Cmd+Shift+R on Mac or Ctrl+Shift+R on Windows)

## Database Schema Overview

The setup includes these main tables:

- **trips** - Trip information (code, name, dates, pricing)
- **participants** - Passengers and attendees
- **payments** - Payment tracking
- **vendors** - Vendor information and pricing
- **expenses** - Trip expenses
- **itineraries** - Daily activity schedules
- **employees** - Team members
- **user_roles** - Role assignments (owner/admin)
- **inventories** - Equipment/inventory tracking
- **profit_distributions** - Profit sharing calculations

## Environment Variables Reference

```bash
# For local development (.env.local)
VITE_SUPABASE_URL=https://britgszpwwesssulmpta.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

These same variables must be added to Vercel Environment Variables for the production deployment to work.

## Need Help?

- Check Supabase logs: **SQL Editor → Recent queries**
- Review application logs: Vercel **Deployments → Runtime logs**
- Verify RLS policies: **Authentication → Policies** in Supabase
