# Fix: Error Foreign Key Constraint pada Inventories

## Error Message
```
Gagal Menghapus
update or delete on table "employees" violates
foreign key constraint "fk_inventory_employee" on
table "inventories"
```

## Penyebab
Ada foreign key constraint `fk_inventory_employee` di tabel `inventories` yang me-referensi tabel `employees`. Constraint ini mungkin ditambahkan secara manual di database dan tidak tercatat di migration files.

Berdasarkan migration files yang ada, tabel `inventories` seharusnya TIDAK memiliki kolom `employee_id` atau foreign key ke tabel `employees`.

## Solusi

### Opsi 1: Hapus Constraint dan Kolom (Recommended)
Jika kolom `employee_id` di tabel `inventories` tidak diperlukan:

1. Buka **Supabase Dashboard** → **SQL Editor**
2. Jalankan script: `FIX_INVENTORY_CONSTRAINT.sql`
3. Script ini akan:
   - Menghapus constraint `fk_inventory_employee`
   - Menghapus kolom `employee_id` dari tabel `inventories` (jika ada)

### Opsi 2: Update Constraint dengan ON DELETE SET NULL
Jika kolom `employee_id` masih diperlukan di tabel `inventories`:

1. Buka **Supabase Dashboard** → **SQL Editor**
2. Jalankan query berikut:

```sql
-- Drop constraint lama
ALTER TABLE public.inventories 
DROP CONSTRAINT IF EXISTS fk_inventory_employee;

-- Tambah constraint baru dengan ON DELETE SET NULL
ALTER TABLE public.inventories 
ADD CONSTRAINT fk_inventory_employee 
FOREIGN KEY (employee_id) 
REFERENCES public.employees(id) 
ON DELETE SET NULL;
```

Dengan `ON DELETE SET NULL`, ketika employee dihapus, nilai `employee_id` di inventories akan menjadi NULL, bukan menolak delete.

## Verifikasi
Setelah menjalankan salah satu solusi di atas, coba hapus atau update employee lagi. Error seharusnya sudah tidak muncul.

## Status
- [ ] Script SQL sudah dibuat: `FIX_INVENTORY_CONSTRAINT.sql`
- [ ] Jalankan script di Supabase SQL Editor
- [ ] Verifikasi: hapus/update employee berhasil tanpa error
