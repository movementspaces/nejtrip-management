# ✅ Custom Facilities Invoice Feature - COMPLETE

## Overview
Menambahkan kemampuan untuk **customize facilities description** sebelum generate invoice PDF. User dapat edit deskripsi fasilitas untuk setiap invoice (temporary, tidak disimpan ke database).

## Problem Statement
- Setiap participant/group mungkin memiliki fasilitas berbeda (upgrade kamar, dll)
- Facilities default tidak selalu sesuai dengan kondisi real
- Perlu flexibility untuk customize per invoice tanpa mengubah data trip

## Solution
Modal customize facilities yang muncul **sebelum** generate invoice PDF.

---

## 🎯 Features

### 1. Modal Customize Facilities
**Trigger:** Saat user klik button "Invoice" di table participants

**Modal Contents:**
- ✅ Participant/Group info (nama, trip, total biaya)
- ✅ List anggota grup (jika grup)
- ✅ Textarea untuk edit facilities (pre-filled dengan default)
- ✅ Button "Generate PDF"

### 2. Smart Default Facilities
**Logic:**
```javascript
// Auto-generate berdasarkan durasi trip
if (nightsCount > 0) {
  "Penginapan {nights} malam
   Makan 3x sehari selama trip
   Retribusi Wisata
   Speed Boat
   Alat Snorkeling
   Tour Guide
   Air mineral selama trip
   Dokumentasi (underwater insta 360 x5)"
} else {
  // Same but tanpa penginapan
}
```

### 3. Support Solo & Group Invoice
**Solo:** 1 participant → 1 invoice dengan custom facilities
**Group:** Multiple participants → 1 invoice grup dengan facilities yang sama untuk semua anggota

---

## 📁 Files Created/Modified

### NEW: `InvoiceFacilitiesModal.jsx`
**Component untuk customize facilities**

**Features:**
- Modal responsive dengan overlay
- Info card dengan gradient background
- Textarea dengan pre-fill default facilities
- Support solo dan group mode
- Disabled state saat loading
- Auto-close setelah generate

**Props:**
```javascript
{
  isOpen: boolean,
  participant: object,
  groupMembers: array,
  trip: object,
  defaultFacilities: string,
  onGenerate: (facilities) => void,
  onClose: () => void,
  loading: boolean
}
```

### MODIFIED: `utils.js`

**1. Added `customFacilities` parameter:**
```javascript
// Before
generateInvoiceHTML(participant, trip, invoiceNumber, invoiceDate, logoMarkup)
generateGroupInvoiceHTML(participants, trip, invoiceNumber, invoiceDate, logoMarkup)

// After
generateInvoiceHTML(..., logoMarkup, customFacilities = null)
generateGroupInvoiceHTML(..., logoMarkup, customFacilities = null)
```

**2. Updated facilities logic:**
```javascript
// Priority: customFacilities > trip.notes > defaultFacilities
const facilitiesText = customFacilities || trip.notes || defaultFacilities;
```

**3. Added helper function:**
```javascript
export function getDefaultFacilities(trip) {
  // Generate smart default based on trip duration
  // Returns formatted string with line breaks
}
```

### MODIFIED: `main.jsx`

**1. Added state:**
```javascript
const [facilitiesModal, setFacilitiesModal] = useState({
  isOpen: false,
  participant: null,
  groupMembers: [],
  trip: null,
  defaultFacilities: ''
});
```

**2. Modified `onSendInvoice` handler:**
```javascript
// Before: Direct PDF generation
onSendInvoice={async (participant) => {
  // Generate PDF immediately
}

// After: Open modal first
onSendInvoice={async (participant) => {
  // Open facilities modal
  setFacilitiesModal({...});
}
```

**3. Added generation handler:**
```javascript
async function handleGenerateInvoiceWithFacilities(customFacilities) {
  // Generate invoice with custom facilities
  // Support both solo and group
  // Download PDF + Open WhatsApp
}
```

**4. Added modal to render:**
```jsx
<InvoiceFacilitiesModal
  isOpen={facilitiesModal.isOpen}
  participant={facilitiesModal.participant}
  groupMembers={facilitiesModal.groupMembers}
  trip={facilitiesModal.trip}
  defaultFacilities={facilitiesModal.defaultFacilities}
  loading={loading}
  onGenerate={handleGenerateInvoiceWithFacilities}
  onClose={() => setFacilitiesModal({...})}
/>
```

---

## 🔄 User Flow

### Solo Participant Invoice
```
1. User klik "Invoice" di table participants
2. Modal muncul dengan:
   - Nama participant
   - Trip info
   - Paket price
   - Textarea facilities (pre-filled)
3. User edit facilities sesuai kebutuhan
   - Contoh: tambah "Kamar suite upgrade"
4. User klik "Generate PDF"
5. Modal loading...
6. PDF terdownload
7. WhatsApp terbuka dengan template pesan
8. Modal close
9. Done
```

### Group Invoice
```
1. User klik "Invoice" di salah satu anggota grup
2. Modal muncul dengan:
   - Nama grup
   - Jumlah anggota (4 orang)
   - List anggota dengan harga masing-masing
   - Total biaya
   - Textarea facilities (untuk seluruh grup)
3. User edit facilities
   - Facilities ini berlaku untuk semua anggota
4. User klik "Generate PDF"
5. Modal loading...
6. PDF grup terdownload (semua anggota dalam 1 PDF)
7. WhatsApp terbuka
8. Modal close
9. Done
```

---

## ✨ Benefits

### For Users
- ✅ **Flexibility** - Bisa customize facilities per invoice
- ✅ **No Database Changes** - Tidak perlu migration atau save data
- ✅ **Smart Defaults** - Auto-generate berdasarkan trip data
- ✅ **Clean UX** - Modal simple, jelas, easy to use
- ✅ **Fast** - Quick edit tanpa navigasi kompleks

### For System
- ✅ **Temporary Only** - Tidak bloat database
- ✅ **Backward Compatible** - Existing invoices tetap work
- ✅ **Consistent** - Support solo & group dengan same interface
- ✅ **Maintainable** - Clean separation of concerns

---

## 📝 Example Use Cases

### Use Case 1: Upgrade Kamar
```
Participant: Ahmad
Default facilities: "Penginapan 7 malam, Hotel bintang 3..."

User edit menjadi:
"Penginapan 7 malam, Hotel bintang 5 (upgrade)
Kamar suite dengan pemandangan Ka'bah
Makan 3x sehari
Tour guide profesional
Dokumentasi unlimited"

Generate → Invoice dengan facilities custom
```

### Use Case 2: Group dengan Extra Facility
```
Group: Keluarga Budi (4 orang)
Default: Standard facilities

User edit menjadi:
"Penginapan 2 kamar double
Upgrade breakfast buffet
Private tour guide
Extra luggage allowance
Airport lounge access"

Generate → Invoice grup dengan facilities custom
```

### Use Case 3: Quick Generate dengan Default
```
User tidak perlu edit → langsung klik "Generate PDF"
Invoice tergenerate dengan smart default facilities
```

---

## 🎨 UI Design

### Modal Layout
```
┌─────────────────────────────────────────┐
│  📄 Generate Invoice - Grup        [X]  │
├─────────────────────────────────────────┤
│  ┌─────────────────────────────────┐   │
│  │ Nama Grup: Keluarga Budi        │   │
│  │ Jumlah Anggota: 4 orang         │   │
│  │ Trip: Umroh Jakarta             │   │
│  │ Total Biaya: Rp 60.000.000      │   │
│  │                                  │   │
│  │ Anggota Grup:                   │   │
│  │ • Budi - Rp 15.000.000          │   │
│  │ • Ani - Rp 15.000.000           │   │
│  │ • Cici - Rp 15.000.000          │   │
│  │ • Dedi - Rp 15.000.000          │   │
│  └─────────────────────────────────┘   │
│                                         │
│  Fasilitas yang Didapatkan              │
│  ┌─────────────────────────────────┐   │
│  │ Penginapan 7 malam              │   │
│  │ Makan 3x sehari selama trip     │   │
│  │ Retribusi Wisata                │   │
│  │ Speed Boat                       │   │
│  │ Alat Snorkeling                 │   │
│  │ Tour Guide                       │   │
│  │ Air mineral selama trip         │   │
│  │ Dokumentasi (underwater...)     │   │
│  │                                  │   │
│  └─────────────────────────────────┘   │
│  Edit deskripsi fasilitas yang berlaku │
│  untuk semua anggota grup               │
│                                         │
├─────────────────────────────────────────┤
│              [Batal]  [📥 Generate PDF] │
└─────────────────────────────────────────┘
```

### Color Scheme
- **Overlay:** rgba(0,0,0,0.5)
- **Modal:** White (#fff)
- **Info Card:** Gradient #f0f9fc → #fff8f0
- **Border:** #b8e6f0 (light blue)
- **Primary Button:** Gradient #1e9dbf → #27b5d8
- **Text:** #111827 (dark), #6b7280 (medium), #9ca3af (light)

---

## 🧪 Testing Checklist

### Solo Invoice
- [ ] Klik "Invoice" → Modal muncul
- [ ] Info participant correct
- [ ] Default facilities ter-load
- [ ] Edit facilities → text ter-update
- [ ] Generate PDF → PDF terdownload
- [ ] WhatsApp terbuka dengan template
- [ ] Modal close setelah generate

### Group Invoice
- [ ] Klik "Invoice" dari salah satu anggota grup
- [ ] Modal show "Generate Invoice - Grup"
- [ ] List semua anggota muncul
- [ ] Total biaya correct (sum semua anggota)
- [ ] Edit facilities
- [ ] Generate PDF → 1 PDF untuk seluruh grup
- [ ] PDF content correct (semua anggota listed)
- [ ] Facilities yang diedit muncul di PDF

### Edge Cases
- [ ] Trip tanpa end_date → Handle gracefully
- [ ] Facilities kosong → Default text muncul
- [ ] Loading state → Button disabled, text "Generating..."
- [ ] Cancel → Modal close, tidak generate
- [ ] Multiple clicks → Prevent double generation

---

## 🚀 Implementation Stats

**Files Created:** 1
- InvoiceFacilitiesModal.jsx

**Files Modified:** 2
- main.jsx
- utils.js

**Lines Added:** ~350
**Lines Modified:** ~30

**No Database Migration Required** ✅

---

## 📌 Notes

### Temporary Data
- Facilities **tidak disimpan** ke database
- Setiap generate invoice, user input dari awal
- Ini by design untuk maximum flexibility

### Future Enhancements (Optional)
- [ ] Save facilities to participants.custom_facilities (jika user request)
- [ ] Template facilities (preset untuk common scenarios)
- [ ] Copy facilities from previous invoice
- [ ] Facilities per anggota grup (advanced)

### Known Limitations
- Facilities sama untuk semua anggota grup
- Tidak ada history facilities sebelumnya
- Harus input ulang setiap generate (by design)

---

## Status
✅ **COMPLETE** - Ready for testing
🚫 **NOT PUSHED** - Per user request

**Implementation Date:** 13 Juli 2026
**Developer:** Kiro AI Assistant
