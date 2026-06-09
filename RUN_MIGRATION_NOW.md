# ⚠️ JALANKAN MIGRATION INI SEKARANG

## Error yang Muncul:
```
Gagal: Could not find the 'notes' column of 'evaluations' in the schema cache
```

## Penyebab:
Kolom `notes` belum ditambahkan ke tabel `evaluations` di database Supabase Anda.

## Solusi: Jalankan Migration

### Langkah 1: Buka Supabase Dashboard
1. Buka browser
2. Pergi ke: https://supabase.com/dashboard
3. Login dengan akun Anda
4. Pilih project: **nejtrip-management** (atau nama project Anda)

### Langkah 2: Buka SQL Editor
1. Di sidebar kiri, klik **"SQL Editor"**
2. Klik **"New query"** atau tombol **"+"**

### Langkah 3: Copy & Paste SQL Ini

```sql
-- Migration 007: Add notes column to evaluations table
alter table public.evaluations
  add column if not exists notes text;

comment on column public.evaluations.notes is 'Kritik dan saran dalam format: Kritik: [...] Saran: [...]';
```

### Langkah 4: Run SQL
1. Setelah paste SQL di atas
2. Klik tombol **"Run"** (atau tekan Ctrl/Cmd + Enter)
3. Tunggu sampai muncul pesan sukses: **"Success. No rows returned"**

### Langkah 5: Refresh Aplikasi
1. Kembali ke aplikasi Nejtrip Anda
2. Refresh halaman (F5 atau Cmd+R)
3. Coba tambah evaluasi lagi

## Alternatif: Gunakan Supabase CLI (Jika Sudah Install)

```bash
# Jika Anda punya Supabase CLI di local
supabase db push
```

## Verifikasi Migration Berhasil

Setelah menjalankan SQL di atas, verifikasi dengan query ini di SQL Editor:

```sql
-- Check apakah kolom notes sudah ada
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'evaluations' 
  AND column_name = 'notes';
```

Jika berhasil, akan muncul hasil:
```
column_name | data_type
notes       | text
```

## Screenshot Lokasi SQL Editor

```
Supabase Dashboard
├── SQL Editor  ← KLIK INI
│   ├── New query  ← KLIK INI
│   └── [Paste SQL dan Run]
├── Table Editor
├── Authentication
└── Storage
```

## ⚡ Quick Copy-Paste

Cukup copy ini dan paste di SQL Editor:

```sql
alter table public.evaluations add column if not exists notes text;
```

---

**Setelah migration berhasil, fitur Evaluasi akan berfungsi normal!** 🎉
