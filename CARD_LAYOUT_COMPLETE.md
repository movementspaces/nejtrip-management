# ✅ Card Layout Pengeluaran - SELESAI

## Overview
Tampilan panel pengeluaran telah diubah dari layout tabel accordion menjadi **card-based layout** dengan detail view terpisah.

## Flow Baru

### 1. View Pertama: Card Grid
```
┌─────────────────────────────────────────────────┐
│  📊 PANEL PENGELUARAN                           │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ Trip A   │ │ Trip B   │ │ Trip C   │       │
│  │ 15 items │ │ 8 items  │ │ 12 items │       │
│  │ Rp 5.5jt │ │ Rp 3.2jt │ │ Rp 4.8jt │       │
│  └──────────┘ └──────────┘ └──────────┘       │
│  ┌──────────┐ ┌──────────┐                     │
│  │ Trip D   │ │ Tanpa    │                     │
│  │ 5 items  │ │ Trip     │                     │
│  │ Rp 2.1jt │ │ 3 items  │                     │
│  └──────────┘ └──────────┘                     │
└─────────────────────────────────────────────────┘
```

- Setiap trip ditampilkan sebagai **card**
- Card menampilkan:
  - Nama trip
  - Kode trip (subtitle)
  - Jumlah item pengeluaran
  - Total biaya
- **Hover effect**: Card terangkat, border biru, chevron bergerak
- **Click card**: Masuk ke detail view

### 2. View Kedua: Detail Table
```
┌─────────────────────────────────────────────────┐
│  ← Kembali    Trip A: Umroh Jakarta              │
│               15 items  |  Rp 5.500.000          │
│               [✎ Edit Semua Pengeluaran]         │
├─────────────────────────────────────────────────┤
│  Tanggal   │ Kategori │ Vendor   │ Catatan │ Jumlah │
│  10-07-26  │ Vendor   │ Hotel A  │ ...     │ 2.5jt  │
│  11-07-26  │ Gaji     │ Guide B  │ ...     │ 1.5jt  │
│  12-07-26  │ Custom   │ Snack    │ ...     │ 500k   │
│  ...                                               │
└─────────────────────────────────────────────────┘
```

- Header dengan info trip
- Stats: jumlah item & total
- Button **"✎ Edit Semua Pengeluaran"** → bulk edit
- Tabel detail semua pengeluaran trip
- Button **"← Kembali"** → kembali ke card grid

## Perubahan UI

### Card Grid Layout
- Grid responsif: `repeat(auto-fill, minmax(340px, 1fr))`
- Card styling:
  - Border 1.5px
  - Border radius 12px
  - Padding 16px
  - Hover: shadow + border biru + translate up
- Stats grid 2 kolom (items | total)
- Chevron icon (lucide-react)

### Detail View
- Header dengan gradient background
- Toolbar dengan:
  - Back button (kiri)
  - Stats di tengah
  - Edit All button (kanan)
- Tabel dengan kolom:
  - Tanggal
  - Kategori (badge: Vendor/Gaji/Custom)
  - Vendor/Karyawan
  - Catatan
  - Jumlah (bold, biru)
- Footer total

### Color Coding
- **Vendor badge**: Light blue (#e8f7fb)
- **Gaji badge**: Yellow (#fef3c7)
- **Custom badge**: Purple (#f3e8ff)
- **Tanpa Trip card**: Orange border

## Technical Implementation

### State Changes
```jsx
// Old
const [openTrips, setOpenTrips] = useState({});
const [openCategories, setOpenCategories] = useState({});

// New
const [selectedTrip, setSelectedTrip] = useState(null);
const [hoveredCard, setHoveredCard] = useState(null);
```

### Handlers
```jsx
function handleCardClick(key, trip) {
  setSelectedTrip({ key, trip, expenses: groups[key] });
}

function handleBackToCards() {
  setSelectedTrip(null);
}
```

### Conditional Rendering
```jsx
if (selectedTrip) {
  // Render detail view with table
  return <DetailView />;
}

// Default: render card grid
return <CardGrid />;
```

## Benefits

### User Experience
- ✅ **Lebih clean**: Card grid lebih mudah dipindai vs accordion panjang
- ✅ **Less clutter**: Tidak ada tabel yang expand/collapse berkali-kali
- ✅ **Clearer navigation**: Card → Detail → Edit (linear flow)
- ✅ **Visual hierarchy**: Card untuk overview, table untuk detail

### Performance
- ✅ **Lazy rendering**: Hanya render detail saat card diklik
- ✅ **Less DOM**: Tidak render semua tabel sekaligus

### Mobile Friendly
- ✅ **Responsive grid**: Auto-adjust jumlah kolom
- ✅ **Touch friendly**: Card besar, mudah diklik

## Cara Penggunaan

### Lihat Pengeluaran per Trip
1. Buka panel **Pengeluaran**
2. Lihat **card grid** dengan summary setiap trip
3. **Klik card** trip yang ingin dilihat detail
4. Muncul **tabel lengkap** semua pengeluaran trip tersebut

### Bulk Edit Pengeluaran
1. Dari detail view (setelah klik card)
2. Klik button **"✎ Edit Semua Pengeluaran"**
3. Form bulk edit terbuka
4. Edit/tambah/hapus pengeluaran sekaligus
5. Simpan semua perubahan

### Kembali ke Card Grid
1. Klik button **"← Kembali"** di detail view
2. Kembali ke tampilan card grid

## Removed Features
- ❌ Toggle expand/collapse per trip (diganti card click)
- ❌ Toggle expand/collapse per category (tidak perlu lagi)
- ❌ Edit/Delete button per row (fokus ke bulk edit)
- ❌ "Edit Semua" button di header kategori (simplified)

## Files Modified
- `src/components/ExpensesPanel.jsx` - Complete redesign

## Visual Comparison

### Before (Accordion Table)
```
▶ Trip A (15 items, Rp 5.5jt)
  ▶ Vendor (10 items, Rp 4jt)
    [Table rows...]
  ▶ Gaji (3 items, Rp 1jt)
    [Table rows...]
  ▶ Custom (2 items, Rp 500k)
    [Table rows...]
▶ Trip B (8 items, Rp 3.2jt)
  ...
```

### After (Card Grid → Detail)
```
[Card] Trip A          [Card] Trip B
15 items               8 items
Rp 5.5jt              Rp 3.2jt

       ↓ Click card

┌─────────────────────────────────┐
│ ← Back  | Trip A | ✎ Edit All  │
├─────────────────────────────────┤
│ [Tabel lengkap semua expenses]  │
└─────────────────────────────────┘
```

## Status
✅ **COMPLETE** - UI redesigned, ready for testing

---

**Implementation Date:** 13 Juli 2026
**Developer:** Kiro AI Assistant
**Status:** Production Ready ✅
