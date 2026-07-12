# Fitur Grouping Peserta

## Overview
Fitur ini memungkinkan menambahkan beberapa peserta sekaligus dalam satu group dan menghasilkan invoice gabungan per group.

## Use Cases
1. **Keluarga**: Satu keluarga dengan beberapa anggota yang membayar bersama
2. **Rombongan**: Group teman atau kolega yang invoice-nya digabung
3. **Solo**: Peserta individual tetap bisa ditambahkan seperti biasa

## Database Schema

### Tabel: `participants`
Kolom baru yang ditambahkan:
- `group_id` (uuid, nullable): UUID untuk mengelompokkan peserta. NULL = peserta solo
- `group_name` (text, nullable): Nama group opsional (contoh: "Keluarga Budi", "Rombongan Jakarta")

## Workflow

### 1. Menambah Peserta Group
```
1. Klik "Tambah Peserta"
2. Pilih Trip
3. Pilih mode: "Tambah Group" atau "Tambah Solo"
4. Jika Group:
   - Isi nama group (opsional)
   - Tambah peserta 1, peserta 2, dst
   - Setiap peserta punya data lengkap (nama, KTP, phone, dll)
   - Price, meeting point, status, dll bisa berbeda per peserta
5. Submit → Generate group_id yang sama untuk semua peserta dalam group
```

### 2. Invoice per Group
```
- Saat generate invoice untuk peserta dalam group:
  → Invoice menampilkan semua peserta dalam group
  → Total harga = sum dari semua package_price + additional_charges
  → DP dan remaining payment dihitung dari total group
  → Nama invoice: "Invoice Group - [group_name atau nama peserta pertama]"
  
- Saat generate invoice untuk peserta solo:
  → Invoice individual seperti sekarang
```

## Implementation Plan

### Phase 1: Database Migration ✅
- [x] Create migration file
- [ ] Run migration in Supabase
- [ ] Verify columns added

### Phase 2: UI Changes
- [ ] Create linear form for adding multiple participants
- [ ] Add "Group Mode" toggle
- [ ] Add dynamic form rows for each participant in group
- [ ] Update participant list view to show group indicator

### Phase 3: Invoice Logic
- [ ] Update generateInvoiceHTML to support group invoices
- [ ] Update generateInvoicePDF to handle multiple participants
- [ ] Add group summary in invoice

### Phase 4: WhatsApp Integration
- [ ] Update WA message template for group
- [ ] Send individual WA but mention group in message

## Technical Details

### Form Structure (Linear)
```javascript
{
  trip_id: uuid,
  is_group: boolean,
  group_name: string (optional),
  participants: [
    {
      full_name: string,
      id_number: string,
      phone: string,
      city: string,
      package_price: number,
      meeting_point: string,
      participant_status: string,
      dp_amount: number,
      additional_charges: array,
      payment_deadline: date,
      wa_group_joined: boolean
    },
    // ... more participants
  ]
}
```

### Group Invoice Data Structure
```javascript
{
  group_id: uuid,
  group_name: string,
  participants: [
    { full_name, package_price, additional_charges },
    // ...
  ],
  total_package_price: number,
  total_additional_charges: number,
  grand_total: number,
  total_dp: number,
  remaining_payment: number
}
```

## Migration Instructions

1. **Backup data** (opsional tapi recommended)
2. Buka **Supabase Dashboard** → **SQL Editor**
3. Copy-paste isi file `RUN_MIGRATION_018_IN_SUPABASE.sql`
4. Klik **Run**
5. Verify output shows 2 columns added successfully

## Status
- [x] Migration files created
- [x] Migration run in Supabase
- [x] Linear form created
- [x] Form integrated to main.jsx
- [x] Group invoice HTML generator created
- [ ] Group invoice PDF generator
- [ ] Update TablePanel to detect and generate group invoice
- [ ] Testing completed
