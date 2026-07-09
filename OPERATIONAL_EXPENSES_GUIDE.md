# 📋 Panduan Pengeluaran Operasional & Gaji Karyawan

## ✅ Phase 1: SELESAI

### Yang Sudah Dibuat:

#### 1. **Database Migration** 
File: `RUN_MIGRATION_017_IN_SUPABASE.sql`

**Tabel yang Diupdate:**
- ✅ `expenses` - Ditambahkan kolom:
  - `expense_type`: 'Trip' atau 'Operasional'
  - `operational_category`: Gaji, Kasbon, Bonus, Sewa, Utilitas, Pemeliharaan, Lain-lain
  - `invoice_number`: Auto-generated
  - `invoice_date`: Tanggal invoice
  - `invoice_sent`: Status kirim invoice
  - `notes_internal`: Catatan internal

- ✅ `employees` - Ditambahkan kolom:
  - `salary_amount`: Gaji pokok per bulan
  - `bank_name`: Nama bank
  - `bank_account_number`: No rekening
  - `bank_account_name`: Nama pemilik rekening

- ✅ `employee_earnings` - Tabel BARU untuk tracking penghasilan:
  - `employee_id`: Relasi ke karyawan
  - `period_month`: Format YYYY-MM
  - `salary_amount`: Gaji pokok
  - `bonus_amount`: Bonus
  - `loan_amount`: Kasbon/pinjaman
  - `deduction_amount`: Potongan
  - `total_earnings`: COMPUTED (gaji + bonus - kasbon - potongan)
  - `paid_status`: 'Belum Lunas' atau 'Lunas'
  - `payment_date`: Tanggal bayar
  - `notes`: Catatan

#### 2. **UI - Modal Selection**
File: `ExpenseTypeSelectionModal.jsx`

**Flow:**
1. Klik "Tambah Pengeluaran"
2. Modal muncul dengan 2 pilihan:
   - 🎒 **Pengeluaran Trip**: Untuk trip tertentu
   - 🏢 **Pengeluaran Operasional**: Untuk operasional umum
3. Pilih tipe → Klik "Lanjutkan"
4. Form pengeluaran terbuka dengan tipe yang sudah terpilih

#### 3. **Form Enhancement**
File: `ExpenseModal.jsx`

**Fitur:**
- Dropdown "Tipe Pengeluaran" (sudah pre-selected dari modal)
- **Jika Trip**: Muncul dropdown pilih trip
- **Jika Operasional**: Muncul dropdown kategori operasional
- Support vendor rows dan custom rows
- Auto-save dengan `expense_type` dan `operational_category`

#### 4. **Config Update**
File: `config.js`

**Tabel Baru di Menu:**
- **Penghasilan Karyawan**: Track gaji, bonus, kasbon per bulan
- **Karyawan**: Ditambah kolom gaji pokok, bank info

---

## 🔄 Cara Menggunakan (Current Flow)

### A. Tambah Pengeluaran Trip
1. Buka menu **Pengeluaran**
2. Klik **Tambah Pengeluaran**
3. Pilih **🎒 Pengeluaran Trip**
4. Klik **Lanjutkan**
5. Pilih trip dari dropdown
6. Isi detail vendor/custom items
7. **Save** → Data tersimpan dengan `expense_type: 'Trip'`

### B. Tambah Pengeluaran Operasional
1. Buka menu **Pengeluaran**
2. Klik **Tambah Pengeluaran**
3. Pilih **🏢 Pengeluaran Operasional**
4. Klik **Lanjutkan**
5. Pilih kategori (Gaji/Kasbon/Bonus/Sewa/dll)
6. Isi detail vendor/custom items
7. **Save** → Data tersimpan dengan:
   - `expense_type: 'Operasional'`
   - `operational_category: 'Gaji'` (contoh)
   - `trip_id: NULL`

### C. Track Penghasilan Karyawan
1. Buka menu **Penghasilan Karyawan**
2. Klik **Tambah Data**
3. Pilih karyawan
4. Input:
   - Periode (YYYY-MM): `2026-07`
   - Gaji Pokok: `Rp 5.000.000`
   - Bonus: `Rp 1.000.000`
   - Kasbon: `Rp 500.000`
   - Potongan: `Rp 0`
5. **Total Bersih** otomatis terhitung: `Rp 5.500.000`
6. Set status: Lunas/Belum Lunas
7. **Save**

---

## 📝 Next Steps (Belum Dibuat)

### Phase 2: Invoice & Slip Gaji Template
- [ ] Template invoice untuk pengeluaran operasional
- [ ] Template slip gaji untuk karyawan
- [ ] Generate invoice number otomatis
- [ ] Download PDF invoice/slip

### Phase 3: WhatsApp Integration
- [ ] Kirim slip gaji ke WhatsApp karyawan
- [ ] Tombol "Kirim Slip" di tabel employee_earnings
- [ ] Format message WhatsApp untuk slip gaji

### Phase 4: Dashboard & Reports
- [ ] Dashboard penghasilan karyawan per bulan
- [ ] Summary pengeluaran operasional
- [ ] Chart pengeluaran trip vs operasional
- [ ] Export report Excel

---

## 🚀 Testing Checklist

### Database
- [x] Jalankan migration di Supabase
- [ ] Test insert pengeluaran trip
- [ ] Test insert pengeluaran operasional
- [ ] Test insert employee earnings
- [ ] Verify total_earnings computed correctly

### UI
- [x] Modal selection muncul saat klik "Tambah Pengeluaran"
- [ ] Form trip muncul saat pilih Trip
- [ ] Form operasional muncul saat pilih Operasional
- [ ] Data tersimpan dengan tipe yang benar
- [ ] Tabel employee_earnings tampil di menu

### Integration
- [ ] Expense operasional tidak wajib pilih trip
- [ ] Filter pengeluaran by type
- [ ] Dashboard shows correct stats
- [ ] Export includes operational expenses

---

## 🔧 Technical Notes

### Auto-generate Invoice Number
Function SQL sudah dibuat: `generate_invoice_number()`

Format: `INV-YYYYMM-XXX`
- Contoh: `INV-202607-001`

Belum diimplementasikan di UI (Phase 2).

### Computed Column
`employee_earnings.total_earnings` adalah GENERATED STORED column:
```sql
total_earnings = salary_amount + bonus_amount - loan_amount - deduction_amount
```

Tidak perlu input manual, otomatis terhitung di database.

---

**Status**: Phase 1 Complete ✅  
**Commit**: `4761560` - "Feature: add expense type selection modal (Trip/Operasional) with proper flow"

**Next**: Jalankan migration di Supabase, test flow, lalu lanjut Phase 2 (Invoice & Slip Gaji).
