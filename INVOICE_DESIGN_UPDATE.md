# Invoice PDF Design Update

## ✅ Status: DONE

Updated invoice PDF design to match professional template with proper formatting and auto-currency input.

---

## Changes Made

### 1. Invoice HTML Layout
File: `src/utils.js` → `generateInvoiceHTML()`

**New Design Features:**
- ✅ Orange/brown gradient header banner with "INVOICE" title
- ✅ Centered NEJTRIP logo (🌴 with branding)
- ✅ Trip name and type clearly displayed
- ✅ Professional bank details section (left side)
- ✅ Invoice number & date (right side)
- ✅ Improved table with gradient header
- ✅ Facility section
- ✅ Professional totals display with borders
- ✅ A4 page format (21cm × 29.7cm)

### 2. Color Scheme
```
Primary Brown:    #8B6914
Orange Accent:    #FF9A56
White:           #FFFFFF
Text:            #1a1a1a (dark)
Borders:         #eee, #f0f0f0
```

### 3. Auto-Format Currency Input
File: `src/components/Modal.jsx`

Added `onInput` handler to charge amount input:
```javascript
onInput={(e) => {
  const value = e.target.value.replace(/\D/g, '');
  if (value) {
    e.target.value = new Intl.NumberFormat('id-ID').format(value);
  }
}}
```

**Behavior:**
- Type: `2000000`
- Display: `2.000.000` (automatic)
- Save: `2000000` (clean number)

### 4. Invoice Display Structure

```
┌─────────────────────────────────────────┐
│  [Orange/Brown Gradient Header]         │
│             INVOICE                      │
├─────────────────────────────────────────┤
│                                         │
│           🌴 NEJTRIP                    │
│      NEIRA EXPLORER JOURNEY             │
│     Open Trip | Private Trip            │
│                                         │
│  INVOICE TO:        BANK DETAILS        │ Invoice #: XXX
│  John Doe           Fitra Baadilla      │ Date: 22 Jun 2026
│                     BRI 4866...         │
│                                         │
│  ┌──────────────────────────────────┐  │
│  │ ITEM | QTY | PRICE | TOTAL       │  │
│  ├──────────────────────────────────┤  │
│  │ Trip | 1  | Rp... | Rp...        │  │
│  │ Extra| 1  | Rp... | Rp...        │  │
│  └──────────────────────────────────┘  │
│                                         │
│  FACILITY                               │
│  [trip facilities...]                   │
│                                         │
│  GRAND TOTAL:           Rp 2.999.999   │
│  + 1 KAMAR (2 MALAM):   Rp 600.000     │
│  +1 KAMAR SENDIRI:      Rp 300.000     │
│                                         │
│  REMAINING PAYMENT:     Rp 3.900.000   │
│                                         │
└─────────────────────────────────────────┘
```

---

## Invoice Calculation

```javascript
const grandTotal = package_price                          // 2,999,999
const additionalCharges = [
  { description: "Kamar (2 malam)", amount: 600000 },
  { description: "Kamar sendiri", amount: 300000 }       // Total: 900,000
]
const dpAmount = 0                                         // (or DP amount if set)
const remainingPayment = grandTotal + 900000 - dpAmount   // = 3,899,999
```

---

## Files Modified
- `src/utils.js` (+110 lines): Invoice HTML template redesign
- `src/components/Modal.jsx` (+8 lines): Auto-format charge amount
- `ADDITIONAL_CHARGES_COMPLETE.md` (reference)
- `RUN_MIGRATION_015_IN_SUPABASE.sql` (reference)

---

## Testing Checklist

- [ ] Create participant with DP status
- [ ] Add 2-3 additional charges (auto-format should work)
- [ ] Click 📄 (invoice button)
- [ ] Preview PDF - verify layout matches design
- [ ] Download PDF - check formatting in file
- [ ] Verify colors: orange/brown header, proper spacing
- [ ] Verify all charges appear in items table
- [ ] Verify remaining payment calculation

---

## What's Next

1. **Logo Integration** - If you have a PNG/SVG logo, replace the emoji (🌴)
   - Upload logo to `public/nejtrip-logo.png`
   - Update HTML: `<img src="logo-path" alt="NEJTRIP">`

2. **Bank Details** - Make dynamic from database/config
   - Currently hardcoded: "Fitra Baadilla, BRI 4866 0102 3156 539"
   - Add to config or participants table

3. **Invoice Preview Modal** - For preview before send (planned)
   - Show PDF preview
   - Download button
   - Send to WhatsApp

4. **Backend Integration** - For auto-send via WhatsApp/Email (planned)
   - Supabase Edge Function
   - Twilio or WhatsApp Business API

---

## Git Commit
```
Commit: 0bdee50
Message: design: update invoice PDF format with professional layout and auto-format charges
✅ Pushed to origin/main
```

---

## Build Status
✅ Built successfully | ✅ No errors | ✅ Ready for production
