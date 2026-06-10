# Three Requests Implementation Guide

## Status: PARTIALLY DONE

Saya sudah mulai implementasi tapi token budget sudah banyak. Berikut adalah status dan next steps:

---

## 1. EVALUATION EDIT ✅ PARTIALLY DONE

### What's Done:
- ✅ Created Toast component (`src/components/Toast.jsx`) for custom notifications
- ✅ Added edit button to `EvaluationsPanel.jsx`
- ✅ Added `onEdit` prop to panel

### What's Left:
Need to update `main.jsx` to:
1. Import Toast component
2. Handle evaluation edit mode (open form with pre-populated data)
3. Modify `EvaluationForm` to support edit mode
4. Replace browser `alert()` with Toast notifications

### Code Changes Needed in main.jsx:

```javascript
// 1. Import at top:
import { Toast } from './components/Toast.jsx';

// 2. Add state for toast:
const [toast, setToast] = useState(null);

// 3. Add edit handler for evaluations:
const handleEditEvaluation = (evaluation) => {
  setEditing(evaluation);
  setModalMode('edit');
  setIsModalOpen(true);
  // Need to pre-populate kritik & saran in form
};

// 4. Modify EvaluationForm rendering to handle edit
// 5. Replace alert() with Toast

// 6. Render Toast:
{toast && <Toast {...toast} onClose={() => setToast(null)} />}
```

---

## 2. SWAP DASHBOARD POSITIONS (Trip Hari Ini & Status Pembayaran)

### Current Layout:
```
midRow (2 columns):
  ├── Left: Chart (Revenue Trend)
  └── Right: Status Pembayaran

bottomRow (4 columns):
  ├── Profit
  ├── Trip Hari Ini ← MOVE THIS UP
  ├── Recent Trips
  └── Recent Participants
```

### Desired Layout:
```
midRow (2 columns):
  ├── Left: Chart (Revenue Trend)
  └── Right: Trip Hari Ini ← MOVE HERE

bottomRow (3-4 columns):
  ├── Profit
  ├── Status Pembayaran ← MOVE DOWN HERE
  ├── Recent Trips
  └── Recent Participants
```

### Changes in `src/views/DashboardView.jsx`:

1. Move "Trip Hari Ini" section from `bottomRow` to `midRow` (right side)
2. Move "Status Pembayaran" section from `midRow` (right side) to `bottomRow` (left-2 or adjust layout)
3. Update grid layout:
   - `midRow`: keep as `2fr 1fr`  (or adjust)
   - `bottomRow`: change from `1fr 1fr 1fr 1fr` to something that fits 3-4 items

---

## 3. CUSTOM NOTIFICATIONS / TOAST

### What's Done:
- ✅ Created `Toast.jsx` component with:
  - Position options: `bottom-right`, `top-right`
  - Type: `success`, `error`
  - Auto-dismiss after 3 seconds
  - Manual close button
  - Smooth animations (slide in/out)

### Toast Features:
```
✅ Positioned top-right or bottom-right
✅ Success (green) / Error (red) styles
✅ Icon + title + message
✅ Auto-close after 3s
✅ Smooth animations
✅ Close button
```

### What's Left:
1. Import Toast in main.jsx
2. Add toast state management
3. Replace all `alert()` calls with `setToast()`
4. Replace `setMessage()` calls with Toast for better UX

### Usage Example:
```javascript
// Show success toast
setToast({
  type: 'success',
  title: 'Sukses!',
  message: 'Data berhasil disimpan',
  duration: 3000,
  position: 'bottom-right'
});

// Show error toast
setToast({
  type: 'error',
  title: 'Gagal!',
  message: 'Error saat menyimpan: ' + e.message,
  duration: 3000,
  position: 'bottom-right'
});
```

---

## Next Steps (To Complete):

### Priority 1: Replace Alerts with Toast
1. In `main.jsx`, import Toast
2. Add toast state
3. Replace all `alert()` → `setToast()`
4. Replace message bar with Toast for important messages

### Priority 2: Fix Evaluation Edit
1. Modify `EvaluationForm.jsx` to support edit mode
2. Add logic to pre-populate kritik & saran when editing
3. Add delete old + insert new logic in save handler

### Priority 3: Swap Dashboard
1. Move Trip Hari Ini to midRow right
2. Move Status Pembayaran to bottomRow
3. Adjust grid layouts

---

## Files Ready to Use:

✅ `src/components/Toast.jsx` - Complete, ready to import
✅ `src/components/EvaluationsPanel.jsx` - Edit button added, ready
❌ `src/components/EvaluationForm.jsx` - Needs edit mode support
❌ `src/main.jsx` - Needs Toast integration + edit handler
❌ `src/views/DashboardView.jsx` - Needs layout swap

---

## Implementation Order:

1. **Step 1:** Update main.jsx to use Toast for all notifications
2. **Step 2:** Add evaluation edit mode support
3. **Step 3:** Swap dashboard layouts

---

## Toast Component API:

```javascript
<Toast
  type="success" | "error"
  title="String"
  message="String" (optional)
  duration={3000} (milliseconds)
  position="bottom-right" | "top-right"
  onClose={() => {}}
/>
```

---

## Summary of What's Done vs What's Left:

| Task | Status | Notes |
|------|--------|-------|
| Toast Component | ✅ DONE | Ready to use, just import |
| Evaluation Edit Button | ✅ DONE | Button added to panel |
| Toast Integration in main | ❌ TODO | Replace alert() |
| Evaluation Edit Mode | ❌ TODO | Pre-populate form |
| Dashboard Swap | ❌ TODO | Move sections |

---

## Recommendation:

Do this in order for best results:
1. **First:** Toast + replace alerts (quick win, improves UX everywhere)
2. **Second:** Evaluation edit (completes feature set)
3. **Third:** Dashboard layout (UI polish)

---

## Files to Check:
- `src/components/Toast.jsx` - New component (complete)
- `src/components/EvaluationsPanel.jsx` - Edit button added
- `src/main.jsx` - Needs changes for Toast + edit handler
- `src/views/DashboardView.jsx` - Needs layout swap

---

Let me know which one you want me to complete first!
