# Fitur Bulk Edit Pengeluaran

## Overview
Mengubah cara edit pengeluaran dari edit satu-persatu menjadi bulk edit per trip atau per kategori operasional.

## Use Cases
1. **Edit per Trip**: Edit semua pengeluaran untuk satu trip sekaligus
2. **Edit per Operasional**: Edit semua pengeluaran operasional sekaligus (per kategori: Gaji, Sewa, dll)

## User Flow

### Current (Before):
```
1. Lihat list pengeluaran
2. Klik "Edit" pada satu item
3. Edit satu item
4. Save
5. Ulangi untuk item lain (manual, satu-satu)
```

### New (After):
```
1. Lihat list pengeluaran yang dikelompokkan per trip/operasional
2. Klik "Edit Semua" di header group
3. Form terbuka menampilkan SEMUA pengeluaran dalam group tersebut
4. Edit multiple items sekaligus (tambah, ubah, hapus)
5. Save semua perubahan sekaligus
```

## Implementation Status

### Phase 1: UI Update ✅ DONE
- ✅ Add "Edit Semua" button di trip header
- ✅ Add "Edit Semua" button di category header (vendor, salary, custom)

### Phase 2: Bulk Edit Form ✅ DONE
- ✅ Buat komponen ExpenseBulkEditForm
- ✅ Support edit multiple vendor expenses
- ✅ Support edit multiple custom expenses  
- ✅ Support edit multiple salary expenses
- ✅ Support add new rows
- ✅ Support delete rows
- ✅ Track deleted IDs for removal

### Phase 3: Save Logic ✅ DONE
- ✅ Handler untuk update multiple expenses
- ✅ Handler untuk insert new expenses
- ✅ Handler untuk delete expenses
- ✅ Transaction-like save (all or nothing)

### Phase 4: Integration ✅ DONE
- ✅ Connect ExpenseBulkEditForm ke ExpensesPanel
- ✅ Update state management di main.jsx
- ✅ Added handleBulkEdit and handleBulkExpenseSave handlers
- ✅ Added showExpenseBulkEdit state
- ✅ Added onBulkEdit prop to ExpensesPanel

## Technical Implementation

### Files Modified
1. **ExpensesPanel.jsx**
   - Added `onBulkEdit` prop
   - Added "Edit Semua" button to trip headers
   - Added "Edit Semua" button to category headers (vendor, salary, custom)
   - Updated grid columns to accommodate new button
   - Made headers non-clickable where button exists, click handling moved to specific elements

2. **ExpenseBulkEditForm.jsx** (NEW)
   - Created new component for bulk editing
   - Pre-fills with existing expense data
   - Separates expenses into vendor, custom, and salary categories
   - Supports add/edit/delete operations
   - Tracks deleted IDs for removal on save
   - Auto-formatting for rupiah amounts
   - Shows only relevant categories based on filter

3. **main.jsx**
   - Added `showExpenseBulkEdit` state
   - Added `bulkEditData` state
   - Added `handleBulkEdit` handler
   - Added `handleBulkExpenseSave` handler
   - Integrated ExpenseBulkEditForm into render flow
   - Passes onBulkEdit to ExpensesPanel

### Data Flow
```
User clicks "Edit Semua" 
  → handleBulkEdit({ type, tripId, category, expenses })
  → setBulkEditData(data)
  → setShowExpenseBulkEdit(true)
  → ExpenseBulkEditForm renders with pre-filled data
  → User makes changes (edit/add/delete)
  → User clicks "Simpan Semua Perubahan"
  → handleBulkExpenseSave({ updates, inserts, deletes })
  → Process deletes, updates, inserts via Supabase
  → loadAll() to refresh data
  → Show success toast
  → Close bulk edit form
```

### Save Data Structure
```javascript
{
  updates: [
    { id: '123', trip_id: 'abc', amount: 500000, ... }
  ],
  inserts: [
    { trip_id: 'abc', amount: 300000, ... }
  ],
  deletes: ['456', '789']
}
```

## Benefits
- ✅ Lebih cepat untuk edit banyak pengeluaran
- ✅ Konsisten dengan flow add expense (yang sudah multi-row)
- ✅ Mengurangi klik dan navigasi
- ✅ Lebih intuitif untuk manage pengeluaran per trip
- ✅ Support bulk operations: update, insert, delete

## Status
- ✅ Design approved
- ✅ Implementation completed
- ⏳ Testing in progress
- ⏳ Deployed (pending user testing)

## Usage
1. Navigate to Pengeluaran panel
2. Expand any trip or category
3. Click "✎ Edit Semua" button on trip header or category header
4. Form will show all expenses for that group
5. Make changes: edit amounts, dates, add new rows, delete rows
6. Click "✓ Simpan Semua Perubahan" to save
7. All changes will be saved in one transaction

## Notes
- Form automatically separates vendor, custom, and salary expenses
- When editing by category, only that category's expenses are shown
- When editing by trip, all expenses for that trip are shown (all categories)
- Delete operations are tracked and executed before updates/inserts
- All monetary amounts use Indonesian formatting (2.000.000)
