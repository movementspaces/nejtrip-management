import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const BLUE   = '#1e9dbf';
const ORANGE = '#f5921e';

const CATEGORIES = [
  'Transportasi', 'Akomodasi', 'Konsumsi', 'Dokumentasi',
  'Perlengkapan', 'Tiket Masuk', 'Guide', 'Lain-lain',
];

const OPERATIONAL_CATEGORIES = [
  'Gaji', 'Kasbon', 'Bonus', 'Sewa', 'Utilitas', 'Pemeliharaan', 'Lain-lain',
];

function emptyVendorRow() {
  return { id: crypto.randomUUID(), vendor_id: '', employee_id: '', amount: '', notes: '' };
}
function emptyCustomRow() {
  return { id: crypto.randomUUID(), expense_category: '', description: '', amount: '' };
}

function formatRupiah(val) {
  const n = Number(String(val).replace(/\D/g, '')) || 0;
  return n === 0 ? '' : n.toLocaleString('id-ID');
}
function parseRupiah(str) {
  return Number(String(str).replace(/\./g, '').replace(',', '.')) || 0;
}

/**
 * Ekstrak label batch dari trip_name.
 * Contoh: "VIA PELNI MKS (Batch 2)" → "Batch 2"
 * Kalau tidak ada → null
 */
function extractBatch(tripName) {
  const m = String(tripName || '').match(/\(?(batch\s*\d+)\)?/i);
  return m ? m[1].replace(/\s+/g, ' ').trim() : null;
}

/**
 * Build dropdown options dari daftar trip:
 * Semua trip ditampilkan sebagai individual (satu trip per option)
 *
 * Return: Array of { key, label, tripIds, isGroup }
 * key unik untuk value di <select>
 */
function buildDropdownOptions(trips) {
  const options = [];

  // Sort trips: Pelni first, then others
  const pelniTrips = (trips || []).filter(t => t.trip_type === 'Via Pelni').sort((a, b) => (a.trip_code || '').localeCompare(b.trip_code || ''));
  const otherTrips = (trips || []).filter(t => t.trip_type !== 'Via Pelni').sort((a, b) => (a.trip_code || '').localeCompare(b.trip_code || ''));

  [...pelniTrips, ...otherTrips].forEach(t => {
    options.push({
      key: `trip::${t.id}`,
      label: [t.trip_code, t.trip_name].filter(Boolean).join(' — '),
      tripIds: [t.id],
      isGroup: false,
    });
  });

  return options;
}

const s = {
  overlay: {
    alignItems: 'center', background: 'rgba(0,0,0,.45)', backdropFilter: 'blur(4px)',
    bottom: 0, left: 0, right: 0, top: 0, display: 'flex',
    justifyContent: 'center', padding: 24, position: 'fixed', zIndex: 50,
  },
  modal: {
    background: '#fff', borderRadius: 20, boxShadow: '0 24px 80px rgba(0,0,0,.18)',
    display: 'flex', flexDirection: 'column', maxHeight: '92vh', maxWidth: 820, width: '100%',
  },
  header: {
    alignItems: 'center', borderBottom: '1.5px solid #f3f4f6', display: 'flex',
    flexShrink: 0, justifyContent: 'space-between', padding: '18px 24px',
  },
  headerTitle: { fontSize: 16, fontWeight: 700, margin: 0, color: '#111827' },
  closeBtn: {
    alignItems: 'center', background: '#f3f4f6', border: 0, borderRadius: 8,
    color: '#6b7280', display: 'flex', fontSize: 18, height: 32,
    justifyContent: 'center', lineHeight: 1, width: 32, cursor: 'pointer',
  },
  body: { flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 },
  topRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  section: {
    background: '#f9fafb', border: '1.5px solid #f3f4f6', borderRadius: 14, padding: '16px 18px',
  },
  sectionHeader: { alignItems: 'center', display: 'flex', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: { fontSize: 13, fontWeight: 700, color: '#374151', margin: 0 },
  sectionSub: { fontSize: 11, color: '#9ca3af', margin: '2px 0 0' },
  addRowBtn: {
    alignItems: 'center', background: 'transparent', border: `1.5px dashed ${BLUE}`,
    borderRadius: 8, color: BLUE, cursor: 'pointer', display: 'flex',
    fontSize: 12, fontWeight: 600, gap: 5, padding: '5px 12px',
  },
  colHeader: {
    display: 'grid', gap: 8, marginBottom: 6, padding: '0 12px',
  },
  colLabel: {
    color: '#9ca3af', fontSize: 10, fontWeight: 700, letterSpacing: '.05em',
    textTransform: 'uppercase', margin: 0,
  },
  row: {
    alignItems: 'center', background: '#fff', border: '1.5px solid #e5e7eb',
    borderRadius: 10, display: 'grid', gap: 8, marginBottom: 8, padding: '10px 12px',
  },
  vendorGrid: { gridTemplateColumns: '2fr 1.8fr 1.4fr 1.8fr auto' },
  customGrid: { gridTemplateColumns: '1.5fr 2fr 1.5fr auto' },
  input: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 8,
    color: '#111827', fontSize: 13, height: 36, padding: '0 10px',
    width: '100%', fontFamily: 'inherit', outline: 'none',
  },
  inputReadonly: {
    background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 8,
    color: '#15803d', fontSize: 13, height: 36, padding: '0 10px',
    width: '100%', fontFamily: 'inherit', outline: 'none', fontWeight: 600,
  },
  select: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 8,
    color: '#111827', fontSize: 13, height: 36, padding: '0 8px',
    width: '100%', fontFamily: 'inherit', outline: 'none', cursor: 'pointer',
  },
  deleteBtn: {
    alignItems: 'center', background: '#fef2f2', border: 0, borderRadius: 8,
    color: '#ef4444', cursor: 'pointer', display: 'flex', fontSize: 16,
    height: 36, justifyContent: 'center', width: 36, flexShrink: 0,
  },
  summary: {
    alignItems: 'center', background: 'linear-gradient(135deg,#e8f7fb,#fff8f0)',
    border: `1.5px solid #b8e6f0`, borderRadius: 12, display: 'flex',
    justifyContent: 'space-between', padding: '12px 18px',
  },
  summaryLabel: { color: '#6b7280', fontSize: 12, fontWeight: 600 },
  summaryValue: { color: BLUE, fontSize: 18, fontWeight: 800 },
  footer: {
    alignItems: 'center', borderTop: '1.5px solid #f3f4f6', display: 'flex',
    flexShrink: 0, gap: 10, justifyContent: 'flex-end', padding: '14px 24px 20px',
  },
  cancelBtn: {
    background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: 9,
    color: '#374151', cursor: 'pointer', fontWeight: 600, minHeight: 40, padding: '0 16px',
  },
  saveBtn: {
    background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0, borderRadius: 9,
    boxShadow: `0 2px 8px rgba(30,157,191,.25)`, color: '#fff', cursor: 'pointer',
    fontWeight: 700, minHeight: 40, padding: '0 22px', transition: 'opacity .15s',
  },
  errMsg: {
    background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8,
    color: '#b91c1c', fontSize: 12, marginRight: 'auto', padding: '8px 12px',
  },
  labelStyle: {
    color: '#6b7280', fontSize: 11, fontWeight: 600, letterSpacing: '.03em',
    textTransform: 'uppercase', marginBottom: 4, display: 'block',
  },
  tripHint: {
    fontSize: 11, color: '#0f7a96', marginTop: 5, display: 'flex',
    alignItems: 'center', gap: 4,
  },
  tripHintBadge: {
    background: '#e8f7fb', borderRadius: 6, color: '#0f7a96',
    fontSize: 10, fontWeight: 700, padding: '2px 7px',
  },
};

export function ExpenseModal({
  isOpen, editing,
  trips,                  // ← sekarang terima array trip lengkap (bukan tripOptions flat)
  vendorOptions, vendorRecords, employeeOptions,
  loading, message, onClose, onSave,
}) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 480;
  const today = new Date().toISOString().split('T')[0];
  const [expenseType, setExpenseType] = useState('Trip');
  const [operationalCategory, setOperationalCategory] = useState('');
  const [selectedKey,  setSelectedKey]  = useState('');   // key dari buildDropdownOptions
  const [expenseDate,  setExpenseDate]  = useState(today);
  const [vendorRows,   setVendorRows]   = useState([emptyVendorRow()]);
  const [customRows,   setCustomRows]   = useState([emptyCustomRow()]);

  const dropdownOptions = buildDropdownOptions(trips);

  // Cari option yang sedang dipilih
  const selectedOption = dropdownOptions.find(o => o.key === selectedKey) || null;
  const selectedTripIds = selectedOption?.tripIds || [];

  useEffect(() => {
    if (!isOpen) return;
    if (editing) {
      setExpenseType(editing.expense_type || 'Trip');
      setOperationalCategory(editing.operational_category || '');
      setExpenseDate(editing.expense_date || today);
      
      // Cari key yang mengandung trip_id dari editing (only for Trip expenses)
      if (editing.expense_type === 'Trip' && editing.trip_id) {
        const match = dropdownOptions.find(o => o.tripIds.includes(editing.trip_id));
        setSelectedKey(match ? match.key : '');
      } else {
        setSelectedKey('');
      }
      
      // Load editing data into appropriate rows
      if (editing.vendor_id) {
        // Vendor expense
        setVendorRows([{ 
          id: 'e', 
          vendor_id: editing.vendor_id, 
          employee_id: editing.employee_id || '', 
          amount: String(editing.amount || ''), 
          notes: '' // Notes field for keterangan, not category
        }]);
        setCustomRows([emptyCustomRow()]);
      } else {
        // Custom expense
        setVendorRows([emptyVendorRow()]);
        setCustomRows([{ 
          id: 'e', 
          expense_category: editing.expense_category || '', 
          description: editing.notes || '', 
          amount: String(editing.amount || '') 
        }]);
      }
    } else {
      setExpenseType('Trip');
      setOperationalCategory('');
      setSelectedKey(''); 
      setExpenseDate(today);
      setVendorRows([emptyVendorRow()]); 
      setCustomRows([emptyCustomRow()]);
    }
  }, [isOpen, editing, dropdownOptions.length]);

  if (!isOpen) return null;

  function getVendorPrice(vendorId) {
    const v = (vendorRecords || []).find(r => r.id === vendorId);
    return v?.price ? Number(v.price) : null;
  }

  function updateVendor(id, field, value) {
    setVendorRows(rows => rows.map(r => {
      if (r.id !== id) return r;
      const updated = { ...r, [field]: value };
      if (field === 'vendor_id') {
        const price = getVendorPrice(value);
        if (price && !r.amount) updated.amount = String(price);
      }
      return updated;
    }));
  }

  function updateCustom(id, field, value) {
    setCustomRows(rows => rows.map(r => r.id === id ? { ...r, [field]: value } : r));
  }

  const totalVendor = vendorRows.reduce((s, r) => s + parseRupiah(r.amount), 0);
  const totalCustom = customRows.reduce((s, r) => s + parseRupiah(r.amount), 0);
  const total = totalVendor + totalCustom;
  const filledItems = vendorRows.filter(r => r.amount).length + customRows.filter(r => r.amount).length;

  // Total record yang akan dibuat = filledItems × jumlah trip yang terpilih
  const totalRecords = filledItems * (selectedTripIds.length || 1);

  function handleSave() {
    const items = [];
    // For operational expenses, tripIds can be [null]
    const tripIds = expenseType === 'Operasional' ? [null] : (selectedTripIds.length > 0 ? selectedTripIds : [null]);
    
    // Validation for operational expenses
    if (expenseType === 'Operasional' && !operationalCategory) {
      alert('Silakan pilih kategori operasional');
      return;
    }
    
    // Validation for trip expenses
    if (expenseType === 'Trip' && tripIds[0] === null) {
      alert('Silakan pilih trip');
      return;
    }

    tripIds.forEach(tid => {
      const base = { 
        trip_id: tid, 
        expense_date: expenseDate,
        expense_type: expenseType,
        operational_category: expenseType === 'Operasional' ? operationalCategory : null
      };

      vendorRows.forEach(r => {
        if (!r.amount) return;
        const vendor = (vendorRecords || []).find(v => v.id === r.vendor_id);
        const emp = (employeeOptions || []).find(e => e.id === r.employee_id);
        
        items.push({
          ...base,
          vendor_id: r.vendor_id || null,
          employee_id: r.employee_id || null,
          expense_category: vendor?.vendor_name || 'Vendor',
          amount: parseRupiah(r.amount),
          notes: r.notes || (emp ? `Penyewa: ${emp.label}` : null),
        });
      });

      customRows.forEach(r => {
        if (!r.amount) return;
        items.push({
          ...base,
          vendor_id: null,
          employee_id: null,
          expense_category: r.expense_category || 'Lain-lain',
          amount: parseRupiah(r.amount),
          notes: r.description || null,
        });
      });
    });

    if (items.length === 0) {
      alert('Silakan isi minimal 1 pengeluaran dengan jumlah');
      return;
    }
    
    onSave(items);
  }

  // No need to separate into pelni/individual - all trips are individual now

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={s.header}>
          <div>
            <h2 style={s.headerTitle}>{editing ? 'Edit Pengeluaran' : 'Tambah Pengeluaran'}</h2>
            <p style={{ margin: '2px 0 0', fontSize: 12, color: '#9ca3af' }}>
              {editing ? 'Edit data pengeluaran' : 'Tambahkan beberapa vendor dan item sekaligus'}
            </p>
          </div>
          <button style={s.closeBtn} onClick={onClose} type="button"
            onMouseEnter={e => e.currentTarget.style.background = '#e5e7eb'}
            onMouseLeave={e => e.currentTarget.style.background = '#f3f4f6'}><X size={18} /></button>
        </div>

        {/* Body */}
        <div style={s.body}>

          {/* Tipe Pengeluaran + Tanggal */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
            gap: 12,
          }}>
            <div>
              <span style={s.labelStyle}>Tipe Pengeluaran</span>
              <select style={s.select} value={expenseType} onChange={e => {
                setExpenseType(e.target.value);
                if (e.target.value === 'Operasional') {
                  setSelectedKey(''); // Clear trip selection for operational
                }
              }}>
                <option value="Trip">Pengeluaran Trip</option>
                <option value="Operasional">Pengeluaran Operasional</option>
              </select>
            </div>
            <div>
              <span style={s.labelStyle}>Tanggal Biaya</span>
              <input type="date" style={s.input} value={expenseDate} onChange={e => setExpenseDate(e.target.value)} />
            </div>
          </div>

          {/* Trip Selection (only for Trip type) */}
          {expenseType === 'Trip' && (
            <div>
              <span style={s.labelStyle}>Trip</span>
              <select style={s.select} value={selectedKey} onChange={e => setSelectedKey(e.target.value)}>
                <option value="">— Pilih Trip —</option>
                {dropdownOptions.map(o => (
                  <option key={o.key} value={o.key}>{o.label}</option>
                ))}
              </select>

              {/* Hint jumlah trip yang tercakup */}
              {selectedOption && (
                <div style={s.tripHint}>
                  <span style={{ ...s.tripHintBadge, background: '#f0fdf4', color: '#15803d' }}>INDIVIDUAL</span>
                  1 trip dipilih
                </div>
              )}
            </div>
          )}

          {/* Operational Category (only for Operasional type) */}
          {expenseType === 'Operasional' && (
            <div>
              <span style={s.labelStyle}>Kategori Operasional</span>
              <select style={s.select} value={operationalCategory} onChange={e => setOperationalCategory(e.target.value)}>
                <option value="">— Pilih Kategori —</option>
                {OPERATIONAL_CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          {/* ── Vendor rows ── */}
          <div style={s.section}>
            <div style={s.sectionHeader}>
              <div>
                <p style={s.sectionTitle}>Pengeluaran Vendor</p>
                <p style={s.sectionSub}>Pilih vendor — harga otomatis terisi jika sudah diset</p>
              </div>
              <button style={s.addRowBtn} type="button" onClick={() => setVendorRows(r => [...r, emptyVendorRow()])}>
                + Tambah Baris
              </button>
            </div>

            <div style={{ ...s.colHeader, gridTemplateColumns: isMobile ? 'auto 1fr' : s.vendorGrid, ...s.vendorGrid }}>
              {isMobile ? (
                <>
                  <span style={s.colLabel}>Item</span>
                  <span style={s.colLabel}>Info</span>
                </>
              ) : (
                ['Vendor', 'Penyewa (Karyawan)', 'Harga', 'Keterangan', ''].map((h, i) => (
                  <span key={i} style={s.colLabel}>{h}</span>
                ))
              )}
            </div>

            {vendorRows.map(row => {
              const autoPrice = row.vendor_id ? getVendorPrice(row.vendor_id) : null;
              return isMobile ? (
                <div key={row.id} style={{
                  ...s.row,
                  gridTemplateColumns: 'auto 1fr',
                  gap: 12,
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <select style={{ ...s.select, width: 'auto', minWidth: 120 }} value={row.vendor_id}
                      onChange={e => updateVendor(row.id, 'vendor_id', e.target.value)}>
                      <option value="">Vendor</option>
                      {vendorOptions.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <select style={s.select} value={row.employee_id}
                      onChange={e => updateVendor(row.id, 'employee_id', e.target.value)}>
                      <option value="">Karyawan</option>
                      {employeeOptions.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                    </select>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input
                        style={{ ...s.input, flex: 1 }}
                        type="text"
                        placeholder="Harga"
                        value={row.amount ? formatRupiah(row.amount) : ''}
                        onChange={e => {
                          const numValue = e.target.value.replace(/\D/g, '');
                          setVendorRows(rows => rows.map(r => 
                            r.id === row.id ? { ...r, amount: numValue, _edited: true } : r
                          ));
                        }}
                      />
                      <button style={{ ...s.deleteBtn, flexShrink: 0, opacity: vendorRows.length === 1 ? .4 : 1 }}
                        type="button" onClick={() => setVendorRows(r => r.filter(x => x.id !== row.id))}
                        disabled={vendorRows.length === 1}><X size={16} /></button>
                    </div>
                    <input style={s.input} type="text" placeholder="Keterangan..."
                      value={row.notes} onChange={e => updateVendor(row.id, 'notes', e.target.value)} />
                  </div>
                </div>
              ) : (
                <div key={row.id} style={{ ...s.row, gridTemplateColumns: s.vendorGrid.gridTemplateColumns }}>
                  <select style={s.select} value={row.vendor_id}
                    onChange={e => updateVendor(row.id, 'vendor_id', e.target.value)}>
                    <option value="">— Pilih Vendor —</option>
                    {vendorOptions.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </select>

                  <select style={s.select} value={row.employee_id}
                    onChange={e => updateVendor(row.id, 'employee_id', e.target.value)}>
                    <option value="">— Pilih Karyawan —</option>
                    {employeeOptions.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </select>

                  <div style={{ position: 'relative' }}>
                    <input
                      style={autoPrice && !row._edited ? s.inputReadonly : s.input}
                      type="text"
                      placeholder="0"
                      value={row.amount ? formatRupiah(row.amount) : ''}
                      onChange={e => {
                        updateVendor(row.id, 'amount', e.target.value.replace(/\D/g, ''));
                        setVendorRows(rows => rows.map(r => r.id === row.id ? { ...r, _edited: true } : r));
                      }}
                    />
                    {autoPrice && !row._edited && (
                      <span style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', fontSize: 9, color: '#15803d', fontWeight: 700, pointerEvents: 'none' }}>
                        AUTO
                      </span>
                    )}
                  </div>

                  <input style={s.input} type="text" placeholder="Keterangan..."
                    value={row.notes} onChange={e => updateVendor(row.id, 'notes', e.target.value)} />

                  <button style={{ ...s.deleteBtn, opacity: vendorRows.length === 1 ? .4 : 1 }}
                    type="button" onClick={() => setVendorRows(r => r.filter(x => x.id !== row.id))}
                    disabled={vendorRows.length === 1}><X size={16} /></button>
                </div>
              );
            })}
          </div>

          {/* ── Custom rows ── */}
          <div style={s.section}>
            <div style={s.sectionHeader}>
              <div>
                <p style={s.sectionTitle}>Pengeluaran Custom</p>
                <p style={s.sectionSub}>Biaya operasional tanpa vendor spesifik</p>
              </div>
              <button style={s.addRowBtn} type="button" onClick={() => setCustomRows(r => [...r, emptyCustomRow()])}>
                + Tambah Baris
              </button>
            </div>

            <div style={{ ...s.colHeader, gridTemplateColumns: isMobile ? 'auto 1fr' : s.customGrid, ...s.customGrid }}>
              {isMobile ? (
                <>
                  <span style={s.colLabel}>Item</span>
                  <span style={s.colLabel}>Info</span>
                </>
              ) : (
                ['Kategori', 'Keterangan', 'Jumlah (Rp)', ''].map((h, i) => (
                  <span key={i} style={s.colLabel}>{h}</span>
                ))
              )}
            </div>

            {customRows.map(row => (
              isMobile ? (
                <div key={row.id} style={{
                  ...s.row,
                  gridTemplateColumns: 'auto 1fr',
                  gap: 12,
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <select style={{ ...s.select, width: 'auto', minWidth: 120 }} value={row.expense_category}
                      onChange={e => updateCustom(row.id, 'expense_category', e.target.value)}>
                      <option value="">Kategori</option>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <input style={s.input} type="text" placeholder="Keterangan..."
                      value={row.description} onChange={e => updateCustom(row.id, 'description', e.target.value)} />
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input style={{ ...s.input, flex: 1 }} type="text" placeholder="Jumlah"
                        value={row.amount ? formatRupiah(row.amount) : ''}
                        onChange={e => updateCustom(row.id, 'amount', e.target.value.replace(/\D/g, ''))} />
                      <button style={{ ...s.deleteBtn, flexShrink: 0, opacity: customRows.length === 1 ? .4 : 1 }}
                        type="button" onClick={() => setCustomRows(r => r.filter(x => x.id !== row.id))}
                        disabled={customRows.length === 1}><X size={16} /></button>
                    </div>
                  </div>
                </div>
              ) : (
                <div key={row.id} style={{ ...s.row, gridTemplateColumns: s.customGrid.gridTemplateColumns }}>
                  <select style={s.select} value={row.expense_category}
                    onChange={e => updateCustom(row.id, 'expense_category', e.target.value)}>
                    <option value="">— Kategori —</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input style={s.input} type="text" placeholder="Keterangan..."
                    value={row.description} onChange={e => updateCustom(row.id, 'description', e.target.value)} />
                  <input style={s.input} type="text" placeholder="0"
                    value={row.amount ? formatRupiah(row.amount) : ''}
                    onChange={e => updateCustom(row.id, 'amount', e.target.value.replace(/\D/g, ''))} />
                  <button style={{ ...s.deleteBtn, opacity: customRows.length === 1 ? .4 : 1 }}
                    type="button" onClick={() => setCustomRows(r => r.filter(x => x.id !== row.id))}
                    disabled={customRows.length === 1}><X size={16} /></button>
                </div>
              )
            ))}
          </div>

          {/* Total */}
          <div style={s.summary}>
            <div>
              <span style={s.summaryLabel}>Total Pengeluaran</span>
              <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9ca3af' }}>
                {filledItems} item
              </p>
            </div>
            <span style={s.summaryValue}>
              {total.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })}
            </span>
          </div>

        </div>

        {/* Footer */}
        <div style={{
          ...s.footer,
          flexDirection: isMobile ? 'column-reverse' : 'row',
          gap: isMobile ? 8 : 10,
        }}>
          {message && <p style={{ ...s.errMsg, width: isMobile ? '100%' : 'auto', marginRight: isMobile ? 0 : 'auto' }}>{message}</p>}
          <button style={{ ...s.cancelBtn, width: isMobile ? '100%' : 'auto' }} onClick={onClose} type="button">Batal</button>
          <button style={{ ...s.saveBtn, opacity: loading ? .6 : 1, width: isMobile ? '100%' : 'auto' }}
            disabled={loading} type="button" onClick={handleSave}>
            {loading ? 'Menyimpan…' : `Simpan ${filledItems} Record`}
          </button>
        </div>

      </div>
    </div>
  );
}
