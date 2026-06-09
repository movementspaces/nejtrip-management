# Nejtrip Management

Sistem management travel berbasis ERD Nejtrip, dibuat dengan React, Vite, dan Supabase.

## Fitur

- CRUD untuk semua tabel ERD: trips, participants, payments, follow ups, vendors, transports, expenses, employees, crews, itineraries, evaluations, dan profit distributions.
- Relasi antar tabel memakai pilihan dropdown.
- Dashboard ringkas untuk jumlah trip, peserta, income, dan expenses.
- Supabase Auth untuk akses admin.
- SQL schema Supabase tersedia di `supabase/schema.sql`.

## Setup

1. Install dependency:

   ```bash
   npm install
   ```

2. Buat file env:

   ```bash
   cp .env.example .env.local
   ```

3. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari project Supabase.

4. Jalankan isi `supabase/schema.sql` di Supabase SQL Editor.

5. Jalankan aplikasi:

   ```bash
   npm run dev
   ```

6. Buka aplikasi, daftar akun admin, lalu mulai input data.

## Build

```bash
npm run build
```
