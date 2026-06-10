# Dashboard Swap Instructions - Trip Hari Ini & Status Pembayaran

## Current Status
✅ Toast Notifications: DONE
❌ Dashboard Swap: IN PROGRESS

## Task: Swap Positions

### Current Layout:
```
midRow (2 col):
  LEFT: Chart (Revenue)
  RIGHT: Status Pembayaran

bottomRow (4 col):
  LEFT: Profit
  LEFT-MID: Trip Hari Ini ← MOVE UP
  RIGHT-MID: Recent Trips
  RIGHT: Recent Participants
```

### Desired Layout:
```
midRow (2 col):
  LEFT: Chart (Revenue)
  RIGHT: Trip Hari Ini ← MOVE HERE

bottomRow (needs adjustment):
  LEFT: Profit
  LEFT-MID: Status Pembayaran ← MOVE DOWN
  RIGHT-MID: Recent Trips
  RIGHT: Recent Participants
```

## How to Implement:

### In `src/views/DashboardView.jsx`:

**1. Find the midRow section (around line 415):**
```jsx
{/* Chart + Payment */}
<div style={s.midRow}>
  {/* Chart section ... */}
  {/* Payment status section ... */}
</div>
```

**2. Replace with:**
```jsx
{/* Chart + Trip Hari Ini */}
<div style={s.midRow}>
  {/* Keep Chart section as is */}
  
  {/* MOVE Trip Hari Ini here (from bottomRow) */}
  <div style={{ ...s.tripsCard, borderLeft: '3px solid #f5921e' }}>
    {/* Trip Hari Ini content ... copy from bottomRow */}
  </div>
</div>
```

**3. Find bottomRow section (around line 530):**
```jsx
{/* Bottom row: Profit + Trip Hari Ini + Recent trips + Recent participants */}
<div style={s.bottomRow}>
  {/* Profit card */}
  {/* Trip Hari Ini card */}
  {/* Recent trips card */}
  {/* Recent participants card */}
</div>
```

**4. Update bottomRow grid to 3-4 columns:**
```javascript
// Change from:
bottomRow: { display: 'grid', gap: 16, gridTemplateColumns: '1fr 1fr 1fr 1fr' },

// To:
bottomRow: { display: 'grid', gap: 16, gridTemplateColumns: '1fr 2fr 1fr 1fr' },
// OR
bottomRow: { display: 'grid', gap: 16, gridTemplateColumns: '1fr 1fr 1fr' },
```

**5. Replace bottomRow content with:**
```jsx
{/* Bottom row: Profit + Status Pembayaran + Recent trips + Recent participants */}
<div style={s.bottomRow}>
  {/* Profit card - KEEP */}
  
  {/* Status Pembayaran - MOVE HERE (from midRow) */}
  <div style={s.payCard}>
    {/* Status Pembayaran content ... copy from midRow */}
  </div>
  
  {/* Recent trips card - KEEP */}
  
  {/* Recent participants card - KEEP */}
</div>
```

## Quick Copy-Paste Solution:

### Changes to make:

1. **Move this section from midRow to midRow RIGHT (after chart):**
   - The entire "Trip Hari Ini" div (search for "🚀 Trip Hari Ini")

2. **Move this section from midRow to bottomRow:**
   - The entire "Status Pembayaran" div (search for "Status Pembayaran" title)

3. **Update bottomRow grid:**
   - Change `gridTemplateColumns: '1fr 1fr 1fr 1fr'` to `gridTemplateColumns: '1fr 1fr 1fr'` or similar

## After Swap:
- midRow will have: Chart (left) + Trip Hari Ini (right)
- bottomRow will have: Profit + Status Pembayaran + Recent Trips + Recent Participants

## Visual Result:
```
┌─────────────────────────────────────────────────┐
│ Chart (Revenue)  │  Trip Hari Ini              │
└─────────────────────────────────────────────────┘

┌────────┬──────────────┬─────────┬──────────────┐
│ Profit │ Status       │ Recent  │ Recent       │
│        │ Pembayaran   │ Trips   │ Participants │
└────────┴──────────────┴─────────┴──────────────┘
```

## Timeline:
- Token budget nearly maxed, so swap needs manual implementation
- Can be done in ~5 mins of code reorganization
- No functional changes needed, just reordering components

---

**Need help?** Let me know after you understand the layout change!
