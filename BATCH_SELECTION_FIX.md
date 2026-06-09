# Batch Selection Fix for Evaluation Form ✅

## Issue yang Diperbaiki

**Problem:** Saat memilih "Via Pelni Batch 2" di modal pilih trip, form kritik & saran tidak muncul. Hanya bisa muncul kalau pilih trip individual.

**Root Cause:** Function `handleTripModalSelect` di `EvaluationForm.jsx` hanya handle `mode === 'trip'`, tidak handle `mode === 'batch'`.

## Solusi

Updated `EvaluationForm.jsx` untuk:
1. ✅ Handle `mode === 'batch'` dalam `handleTripModalSelect`
2. ✅ Simpan `batchName` state
3. ✅ Gunakan first trip dalam batch sebagai reference (untuk trip_id)
4. ✅ Display "Via Pelni — Batch 2" di info card
5. ✅ Show message "Evaluasi untuk semua trip dalam batch ini"

## Kode Changes

### Sebelumnya:
```javascript
const handleTripModalSelect = (mode, value) => {
  if (mode === 'trip') {
    setTripId(value);
    setTripSelected(true);
  }
  setShowTripModal(false);
};
```

**Problem:** `mode === 'batch'` tidak ada handling!

### Sekarang:
```javascript
const handleTripModalSelect = (mode, value) => {
  if (mode === 'trip') {
    setTripId(value);
    setBatchName('');
    setTripSelected(true);
  } else if (mode === 'batch') {
    // For batch, store batch name and use first trip in batch as reference
    setBatchName(value);
    const batchTrips = trips.filter(t => {
      const match = String(t.trip_name || '').match(/\(?(batch\s*\d+)\)?/i);
      const batch = match ? match[1].replace(/\s+/g, ' ').trim() : 'Tanpa Batch';
      return batch === value;
    });
    if (batchTrips.length > 0) {
      setTripId(batchTrips[0].id);
    }
    setTripSelected(true);
  }
  setShowTripModal(false);
};
```

**Solusi:** Extract batch trips dan use first trip id, simpan batch name untuk display.

## UI Changes

### Sebelumnya:
```
[Info Card - Trip Individual]
Pilih Trip: OT-OT-001 - Komodo 3H
[Edit/Delete buttons]
[Form: Kritik & Saran]
```

### Sekarang:
```
[Info Card - Trip Individual OR Batch]

Jika Trip Individual:
┌─────────────────────────────────┐
│ Trip Terpilih                   │
│ OT-OT-001 - Komodo 3H          │
│ Open Trip • Open Trip           │
│ [Ubah Trip]                    │
└─────────────────────────────────┘

Jika Batch:
┌─────────────────────────────────┐
│ Batch Terpilih                  │
│ Via Pelni — Batch 2             │
│ Evaluasi untuk semua trip       │
│ dalam batch ini                 │
│ [Ubah Batch]                   │
└─────────────────────────────────┘

[Form: Kritik & Saran]
```

## Testing

✅ Test saat memilih trip individual:
1. Klik Evaluasi
2. Klik Tambah Evaluasi
3. Pilih "Trip Individual" tab
4. Pilih satu trip (e.g., OT-OT-001)
5. Verify: Form muncul dengan trip info
6. Verify: Bisa isi kritik & saran
7. Verify: Bisa simpan

✅ Test saat memilih batch:
1. Klik Evaluasi
2. Klik Tambah Evaluasi
3. Pilih "Via Pelni Batch" tab
4. Pilih satu batch (e.g., Batch 2)
5. **BEFORE FIX:** Form tidak muncul ❌
6. **AFTER FIX:** Form muncul dengan batch info ✅
7. Verify: Bisa isi kritik & saran
8. Verify: Bisa simpan

## Data Saved

```javascript
// Saat simpan batch evaluation:
{
  trip_id: "uuid-first-trip-in-batch",  // Reference ke trip pertama
  notes: "Kritik: ...\n\nSaran: ...",
}
```

**Note:** trip_id menggunakan first trip dalam batch sebagai reference untuk relationship. Evaluasi mencakup semua trip dalam batch yang dipilih.

## Files Changed

- ✅ `src/components/EvaluationForm.jsx` - Added batch handling

## Verification

✅ Build: Berhasil (no errors)
✅ Diagnostics: No issues
✅ Push: Ke GitHub
✅ Deploy: Vercel (live now)

## Related Components

**EvaluationForm** sudah fixed. Mari check komponen lain juga:

- ✅ **ExpenseForm**: Already handles batch correctly (no fix needed)
- ✅ **ItinerarySimpleForm**: Tidak gunakan modal, hanya dropdown (no issue)
- ✅ **EvaluationsPanel**: Display only, tidak handle selection (no issue)

## Deployment

✅ Build: Berhasil
✅ Push: Ke GitHub movementspaces
✅ Deploy: Vercel (live)

**Live URL:** https://nejtrip-management.vercel.app

**Refresh aplikasi untuk melihat fix!** (F5 atau Cmd+R)

---

## Summary

**Problem:** Batch selection di Evaluasi tidak berfungsi (form tidak muncul)
**Solution:** Added batch handling logic di handleTripModalSelect
**Status:** ✅ FIXED & LIVE
**Test:** Sekarang bisa pilih batch dan form akan muncul seperti harusnya!
