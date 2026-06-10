# Setup Guide - Nejtrip Management System

## Initial Setup (First Time Only)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd nejtrip-management
```

### 2. Setup Environment Variables
The app requires Supabase credentials to connect to the database. These are NOT committed to Git for security reasons.

Copy the example env file:
```bash
cp .env.example .env.local
```

The `.env.local` file will now contain the Supabase credentials needed to connect to the database.

### 3. Install Dependencies
```bash
npm install
```

### 4. Start Development Server
```bash
npm run dev
```

The app will run on `http://localhost:5173` (or another port if 5173 is in use).

## Important Notes

- **`.env.local` is in `.gitignore`** - This file contains sensitive Supabase credentials and should never be committed to Git
- Each device that runs the app needs its own `.env.local` file (or copy from `.env.example`)
- Never share the `.env.local` file publicly or commit it to version control

## Troubleshooting

### "Cannot read property 'auth' of null" or Database won't load
- **Issue**: Missing `.env.local` file with Supabase credentials
- **Solution**: Run `cp .env.example .env.local`

### Still not connecting after setting `.env.local`?
1. Stop the dev server (`Ctrl+C`)
2. Delete `node_modules` folder and run `npm install` again
3. Restart the dev server

### Building for Production
```bash
npm run build
```

This creates a `dist` folder with the production-ready build.

## Environment Variables Explained

- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Anonymous key for client-side authentication

These are loaded at build time and embedded in the application.

## Database Migrations

If you're setting up a fresh Supabase project, run the migrations from `supabase/migrations/` folder:

1. Go to Supabase Dashboard → SQL Editor
2. Run each migration file in order (001, 002, 003, etc.)
3. Or run the main schema file: `supabase/schema.sql`

## Support

For issues or questions, please check:
- Supabase documentation: https://supabase.com/docs
- Vite documentation: https://vitejs.dev
- Project issues tracker
