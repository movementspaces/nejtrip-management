# 🎨 Fitur Color Tag untuk Trip

## Apa itu Color Tag?

Color Tag adalah sistem warna untuk **mengelompokkan peserta berdasarkan trip** mereka di tabel Data Peserta. Seperti label/tag di Finder macOS!

## Cara Kerja

### 1. **Set Warna saat Membuat/Edit Trip**
   - Buka menu **Trip**
   - Klik **Tambah Data** atau **Edit** pada trip existing
   - Pilih **Warna Tag** dari dropdown:
     - 🔵 Biru
     - 🟠 Orange
     - 🟢 Hijau
     - 🔴 Merah
     - 🟣 Ungu
     - 🩷 Pink
     - 🟡 Kuning
     - ⚪ Abu

### 2. **Lihat Hasilnya di Tabel Peserta**
   - Buka menu **Peserta**
   - Semua peserta dari **trip yang sama** akan memiliki **warna baris yang sama**
   - Mudah membedakan peserta dari trip A vs trip B!

## Contoh Penggunaan

**Trip "Banda Neira Batch 1"** → Warna: **Biru**
- Ilham (Baris biru muda)
- Haning (Baris biru muda)
- Alvia (Baris biru muda)

**Trip "Banda Neira Batch 2"** → Warna: **Orange**
- Helmiro (Baris orange muda)
- Threeo (Baris orange muda)

**Trip "Pesawat"** → Warna: **Hijau**
- Siti (Baris hijau muda)
- Fitri (Baris hijau muda)

## Palet Warna

Semua warna menggunakan shade **lembut dan pastel** agar nyaman di mata:

| Warna  | Background | Hover     |
|--------|-----------|-----------|
| Biru   | #eff6ff   | #dbeafe   |
| Orange | #fff7ed   | #ffedd5   |
| Hijau  | #f0fdf4   | #dcfce7   |
| Merah  | #fef2f2   | #fee2e2   |
| Ungu   | #faf5ff   | #f3e8ff   |
| Pink   | #fdf2f8   | #fce7f3   |
| Kuning | #fefce8   | #fef9c3   |
| Abu    | #f9fafb   | #f3f4f6   |

## Fallback

Jika trip **tidak memiliki color tag**, sistem akan menggunakan **zebra striping** default (putih/cream bergantian).

## Database Migration

Jalankan SQL berikut di **Supabase SQL Editor**:

```sql
-- File: RUN_MIGRATION_016_IN_SUPABASE.sql
ALTER TABLE public.trips
ADD COLUMN IF NOT EXISTS color_tag text;
```

## Manfaat

✅ **Visual Grouping** - Langsung tahu peserta dari trip mana
✅ **Mudah Dibaca** - Tidak bingung saat scroll panjang
✅ **Fleksibel** - Bisa ganti warna kapan saja
✅ **User Friendly** - Seperti tag di Finder!

---

**Commit**: `1cd457f` - "Feature: add color tag system for trips to visually group participants by trip"
