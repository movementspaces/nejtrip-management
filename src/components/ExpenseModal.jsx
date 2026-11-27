import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Check, Plus, Trash2, Search, Compass, Briefcase, Calendar } from 'lucide-react';

const BLUE = '#1e9dbf';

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

function buildDropdownOptions(trips) {
  const options = [];
  const pelniTrips = (trips || []).filter(t => t.trip_type === 'Via Pelni').sort((a, b) => (a.trip_code || '').localeCompare(b.trip_code || ''));
  const otherTrips = (trips || []).filter(t => t.trip_type !== 'Via Pelni').sort((a, b) => (a.trip_code || '').localeCompare(b.trip_code || ''));

  [...pelniTrips, ...otherTrips].forEach(t => {
    options.push({
      key: `trip::${t.id}`,
      trip: t,
      label: [t.trip_code, t.trip_name].filter(Boolean).join(' — '),
      tripIds: [t.id],
    });
  });

  return options;
}

const s = {
  wrapper: {
    display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 960, margin: '0 auto', width: '100%',
  },
  topBar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap',
    background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 16, padding: '12px 16px',
    boxShadow: '0 1px 4px rgba(0,0,0,.04)',
  },
  backBtn: {
    background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 9,
    color: '#334155', cursor: 'pointer', fontWeight: 700, fontSize: 13,
    minHeight: 38, padding: '0 14px', display: 'inline-flex', alignItems: 'center', gap: 6,
  },
  saveBtn: {
    background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0, borderRadius: 9,
    boxShadow: '0 2px 8px rgba(30,157,191,.25)', color: '#fff', cursor: 'pointer',
    fontWeight: 700, minHeight: 38, padding: '0 18px', fontSize: 13,
    display: 'inline-flex', alignItems: 'center', gap: 6,
  },
  section: {
    background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 16, padding: 16,
    boxShadow: '0 1px 3px rgba(0,0,0,.03)',
  },
  sectionHeader: { alignItems: 'center', display: 'flex', justifyContent: 'space-between', marginBottom: 12, gap: 8, flexWrap: 'wrap' },
  sectionTitle: { fontSize: 14, fontWeight: 700, color: '#0f172a', margin: 0 },
  sectionSub: { fontSize: 12, color: '#64748b', margin: '2px 0 0' },
  addRowBtn: {
    alignItems: 'center', background: '#e0f2fe', border: 0,
    borderRadius: 8, color: '#0369a1', cursor: 'pointer', display: 'inline-flex',
    fontSize: 12, fontWeight: 700, gap: 4, padding: '7px 12px', whiteSpace: 'nowrap',
  },
  colLabel: {
    color: '#64748b', fontSize: 11, fontWeight: 700, letterSpacing: '.04em',
    textTransform: 'uppercase', margin: '0 0 6px', display: 'block',
  },
  input: {
    background: '#fff', border: '1px solid #cbd5e1', borderRadius: 8,
    color: '#0f172a', fontSize: 13, minHeight: 38, padding: '0 10px',
    width: '100%', fontFamily: 'inherit', outline: 'none',
  },
  inputReadonly: {
    background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 8,
    color: '#15803d', fontSize: 13, minHeight: 38, padding: '0 10px',
    width: '100%', fontFamily: 'inherit', outline: 'none', fontWeight: 700,
  },
  select: {
    background: '#fff', border: '1px solid #cbd5e1', borderRadius: 8,
    color: '#0f172a', fontSize: 13, minHeight: 38, height: 38, padding: '0 8px',
    width: '100%', fontFamily: 'inherit', outline: 'none', cursor: 'pointer',
  },
  deleteBtn: {
    alignItems: 'center', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8,
    color: '#dc2626', cursor: 'pointer', display: 'inline-flex',
    height: 34, justifyContent: 'center', width: 34, flexShrink: 0,
  },
  summary: {
    alignItems: 'center', background: 'linear-gradient(135deg,#e8f7fb,#fff8f0)',
    border: '1.5px solid #bae6fd', borderRadius: 14, display: 'flex',
    justifyContent: 'space-between', padding: '14px 18px', gap: 10,
  },
  summaryLabel: { color: '#475569', fontSize: 13, fontWeight: 700 },
  summaryValue: { color: BLUE, fontSize: 19, fontWeight: 800 },
  errMsg: {
    background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10,
    color: '#b91c1c', fontSize: 12.5, fontWeight: 600, padding: '10px 14px', margin: 0,
  },
};

export function ExpenseModal({
  isOpen,
  editing,
  initialTripId = null,
  trips,
  vendorOptions,
  vendorRecords,
  employeeOptions,
  loading,
  message,
  onClose,
  onSave,
}) {
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 640);
  const today = new Date().toISOString().split('T')[0];

  const [expenseType, setExpenseType] = useState('Trip');
  const [operationalCategory, setOperationalCategory] = useState('');
  const [selectedKey, setSelectedKey] = useState('');
  const [tripSearch, setTripSearch] = useState('');
  const [changingTrip, setChangingTrip] = useState(false);
  const [expenseDate, setExpenseDate] = useState(today);
  const [vendorRows, setVendorRows] = useState([emptyVendorRow()]);
  const [customRows, setCustomRows] = useState([emptyCustomRow()]);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const dropdownOptions = useMemo(() => buildDropdownOptions(trips), [trips]);

  const filteredDropdownOptions = useMemo(() => {
    const q = tripSearch.trim().toLowerCase();
    if (!q) return dropdownOptions;
    return dropdownOptions.filter(o => o.label.toLowerCase().includes(q) || o.key === selectedKey);
  }, [dropdownOptions, tripSearch, selectedKey]);

  const selectedOption = dropdownOptions.find(o => o.key === selectedKey) || null;
  const selectedTripIds = selectedOption?.tripIds || [];
  const selectedTripObj = selectedOption?.trip || null;

  useEffect(() => {
    if (!isOpen) return;
    setLocalError('');
    setTripSearch('');
    if (editing) {
      setExpenseType(editing.expense_type || 'Trip');
      setOperationalCategory(editing.operational_category || '');
      setExpenseDate(editing.expense_date || today);
      setChangingTrip(false);

      if (editing.expense_type === 'Trip' && editing.trip_id) {
        const match = dropdownOptions.find(o => o.tripIds.includes(editing.trip_id));
        setSelectedKey(match ? match.key : '');
      } else {
        setSelectedKey('');
      }

      if (editing.vendor_id) {
        setVendorRows([{
          id: 'e',
          vendor_id: editing.vendor_id,
          employee_id: editing.employee_id || '',
          amount: String(editing.amount || ''),
          notes: editing.notes || '',
        }]);
        setCustomRows([emptyCustomRow()]);
      } else {
        setVendorRows([emptyVendorRow()]);
        setCustomRows([{
          id: 'e',
          expense_category: editing.expense_category || '',
          description: editing.notes || '',
          amount: String(editing.amount || ''),
        }]);
      }
    } else {
      setExpenseType('Trip');
      setOperationalCategory('');
      if (initialTripId) {
        const match = dropdownOptions.find(o => o.tripIds.includes(initialTripId));
        setSelectedKey(match ? match.key : '');
        setChangingTrip(false);
      } else {
        setSelectedKey('');
        setChangingTrip(true);
      }
      setExpenseDate(today);
      setVendorRows([emptyVendorRow()]);
      setCustomRows([emptyCustomRow()]);
    }
  }, [isOpen, editing, initialTripId, dropdownOptions.length]);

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

  const totalVendor = vendorRows.reduce((sum, r) => sum + parseRupiah(r.amount), 0);
  const totalCustom = customRows.reduce((sum, r) => sum + parseRupiah(r.amount), 0);
  const total = totalVendor + totalCustom;
  const filledItems = vendorRows.filter(r => r.amount).length + customRows.filter(r => r.amount).length;

  function handleSave() {
    setLocalError('');
    const items = [];
    const tripIds = expenseType === 'Operasional' ? [null] : (selectedTripIds.length > 0 ? selectedTripIds : [null]);

    if (expenseType === 'Operasional' && !operationalCategory) {
      setLocalError('Silakan pilih kategori operasional terlebih dahulu.');
      return;
    }

    if (expenseType === 'Trip' && tripIds[0] === null) {
      setLocalError('Silakan pilih trip terlebih dahulu.');
      return;
    }

    tripIds.forEach(tid => {
      const base = {
        trip_id: tid,
        expense_date: expenseDate,
        expense_type: expenseType,
        operational_category: expenseType === 'Operasional' ? operationalCategory : null,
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
      setLocalError('Silakan isi minimal 1 pengeluaran dengan nominal.');
      return;
    }

    onSave(items);
  }

  return (
    <div style={s.wrapper}>
      {/* Top Action Bar */}
      <div style={s.topBar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button style={s.backBtn} onClick={onClose} disabled={loading} type="button">
            <ArrowLeft size={15} /> Kembali
          </button>
          <div>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
              {editing ? 'Edit Pengeluaran' : 'Catat Pengeluaran'}
            </h2>
            <p style={{ margin: 0, fontSize: 11.5, color: '#64748b' }}>
              {selectedTripObj ? selectedTripObj.trip_name : 'Pilih trip atau biaya operasional'}
            </p>
          </div>
        </div>

        <button
          style={{ ...s.saveBtn, opacity: loading ? 0.6 : 1 }}
          disabled={loading}
          type="button"
          onClick={handleSave}
        >
          <Check size={15} />
          {loading ? 'Menyimpan…' : `Simpan (${filledItems} Item)`}
        </button>
      </div>

      {(localError || message) && (
        <p style={s.errMsg}>{localError || message}</p>
      )}

      {/* Selected Trip Banner OR Trip/Operational Picker */}
      <div style={s.section}>
        {selectedTripObj && !changingTrip && expenseType === 'Trip' ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Compass size={18} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#0284c7' }}>{selectedTripObj.trip_code || 'TRIP'}</div>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a' }}>{selectedTripObj.trip_name}</div>
                <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                  <Calendar size={12} />
                  <span>{selectedTripObj.start_date || '-'} · {selectedTripObj.trip_type || 'Trip'}</span>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div>
                <span style={{ ...s.colLabel, marginBottom: 3 }}>Tanggal Biaya</span>
                <input type="date" style={{ ...s.input, minHeight: 34, fontSize: 12 }} value={expenseDate} onChange={e => setExpenseDate(e.target.value)} />
              </div>
              {!editing && (
                <button
                  type="button"
                  onClick={() => setChangingTrip(true)}
                  style={{
                    background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 8,
                    color: '#334155', fontSize: 12, fontWeight: 600, padding: '7px 12px', cursor: 'pointer', marginTop: 18,
                  }}
                >
                  Ganti Trip
                </button>
              )}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1.4fr 1fr', gap: 12, alignItems: 'end' }}>
              <div>
                <span style={s.colLabel}>Tipe Pengeluaran</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, background: '#f1f5f9', padding: 4, borderRadius: 10 }}>
                  <button
                    type="button"
                    onClick={() => setExpenseType('Trip')}
                    style={{
                      border: 0, borderRadius: 7, padding: '8px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                      background: expenseType === 'Trip' ? '#fff' : 'transparent',
                      color: expenseType === 'Trip' ? '#0369a1' : '#64748b',
                      boxShadow: expenseType === 'Trip' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                    }}
                  >
                    <Compass size={14} /> Pengeluaran Trip
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExpenseType('Operasional');
                      setSelectedKey('');
                    }}
                    style={{
                      border: 0, borderRadius: 7, padding: '8px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                      background: expenseType === 'Operasional' ? '#fff' : 'transparent',
                      color: expenseType === 'Operasional' ? '#b45309' : '#64748b',
                      boxShadow: expenseType === 'Operasional' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                    }}
                  >
                    <Briefcase size={14} /> Operasional
                  </button>
                </div>
              </div>

              <div>
                <span style={s.colLabel}>Tanggal Biaya</span>
                <input type="date" style={s.input} value={expenseDate} onChange={e => setExpenseDate(e.target.value)} />
              </div>
            </div>

            {expenseType === 'Trip' ? (
              <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 12, padding: 12 }}>
                <span style={{ ...s.colLabel, color: '#0369a1' }}>Pilih Trip</span>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 8 }}>
                  <div style={{ position: 'relative', flex: isMobile ? '1 1 auto' : '0 0 220px' }}>
                    <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b', pointerEvents: 'none' }} />
                    <input
                      type="search"
                      placeholder="Cari nama/kode trip..."
                      value={tripSearch}
                      onChange={e => setTripSearch(e.target.value)}
                      style={{ ...s.input, paddingLeft: 30, fontSize: 12 }}
                    />
                  </div>
                  <select
                    style={{ ...s.select, flex: 1 }}
                    value={selectedKey}
                    onChange={e => {
                      setSelectedKey(e.target.value);
                      if (e.target.value) setChangingTrip(false);
                    }}
                  >
                    <option value="">— Pilih Trip ({filteredDropdownOptions.length}) —</option>
                    {filteredDropdownOptions.map(o => (
                      <option key={o.key} value={o.key}>{o.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div>
                <span style={s.colLabel}>Kategori Operasional</span>
                <select style={s.select} value={operationalCategory} onChange={e => setOperationalCategory(e.target.value)}>
                  <option value="">— Pilih Kategori —</option>
                  {OPERATIONAL_CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Vendor Rows */}
      <div style={s.section}>
        <div style={s.sectionHeader}>
          <div>
            <p style={s.sectionTitle}>Pengeluaran Vendor</p>
            <p style={s.sectionSub}>Pilih vendor — harga otomatis terisi jika sudah diset</p>
          </div>
          <button style={s.addRowBtn} type="button" onClick={() => setVendorRows(r => [...r, emptyVendorRow()])}>
            <Plus size={14} /> Tambah Baris
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {vendorRows.map((row, idx) => {
            const autoPrice = row.vendor_id ? getVendorPrice(row.vendor_id) : null;
            return isMobile ? (
              <div key={row.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Vendor #{idx + 1}</span>
                  <button
                    style={{ ...s.deleteBtn, width: 30, height: 30, opacity: vendorRows.length === 1 ? 0.4 : 1 }}
                    type="button"
                    onClick={() => setVendorRows(r => r.filter(x => x.id !== row.id))}
                    disabled={vendorRows.length === 1}
                    title="Hapus baris"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <select style={s.select} value={row.vendor_id} onChange={e => updateVendor(row.id, 'vendor_id', e.target.value)}>
                  <option value="">— Pilih Vendor —</option>
                  {vendorOptions.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <select style={s.select} value={row.employee_id} onChange={e => updateVendor(row.id, 'employee_id', e.target.value)}>
                    <option value="">— Tim (opsional) —</option>
                    {employeeOptions.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </select>
                  <div style={{ position: 'relative' }}>
                    <input
                      style={autoPrice && !row._edited ? s.inputReadonly : s.input}
                      type="text"
                      inputMode="numeric"
                      placeholder="Harga (Rp)"
                      value={row.amount ? formatRupiah(row.amount) : ''}
                      onChange={e => {
                        const numValue = e.target.value.replace(/\D/g, '');
                        setVendorRows(rows => rows.map(r => r.id === row.id ? { ...r, amount: numValue, _edited: true } : r));
                      }}
                    />
                    {autoPrice && !row._edited && (
                      <span style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', fontSize: 9, color: '#15803d', fontWeight: 700, pointerEvents: 'none' }}>
                        AUTO
                      </span>
                    )}
                  </div>
                </div>
                <input
                  style={s.input}
                  type="text"
                  placeholder="Keterangan (opsional)..."
                  value={row.notes}
                  onChange={e => updateVendor(row.id, 'notes', e.target.value)}
                />
              </div>
            ) : (
              <div key={row.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '8px 10px', display: 'grid', gridTemplateColumns: '2fr 1.6fr 1.4fr 1.8fr auto', gap: 8, alignItems: 'center' }}>
                <select style={s.select} value={row.vendor_id} onChange={e => updateVendor(row.id, 'vendor_id', e.target.value)}>
                  <option value="">— Pilih Vendor —</option>
                  {vendorOptions.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
                <select style={s.select} value={row.employee_id} onChange={e => updateVendor(row.id, 'employee_id', e.target.value)}>
                  <option value="">— Pilih Tim —</option>
                  {employeeOptions.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
                <div style={{ position: 'relative' }}>
                  <input
                    style={autoPrice && !row._edited ? s.inputReadonly : s.input}
                    type="text"
                    inputMode="numeric"
                    placeholder="Harga (Rp)"
                    value={row.amount ? formatRupiah(row.amount) : ''}
                    onChange={e => {
                      const numValue = e.target.value.replace(/\D/g, '');
                      setVendorRows(rows => rows.map(r => r.id === row.id ? { ...r, amount: numValue, _edited: true } : r));
                    }}
                  />
                  {autoPrice && !row._edited && (
                    <span style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', fontSize: 9, color: '#15803d', fontWeight: 700, pointerEvents: 'none' }}>
                      AUTO
                    </span>
                  )}
                </div>
                <input
                  style={s.input}
                  type="text"
                  placeholder="Keterangan..."
                  value={row.notes}
                  onChange={e => updateVendor(row.id, 'notes', e.target.value)}
                />
                <button
                  style={{ ...s.deleteBtn, opacity: vendorRows.length === 1 ? 0.4 : 1 }}
                  type="button"
                  onClick={() => setVendorRows(r => r.filter(x => x.id !== row.id))}
                  disabled={vendorRows.length === 1}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Rows */}
      <div style={s.section}>
        <div style={s.sectionHeader}>
          <div>
            <p style={s.sectionTitle}>Pengeluaran Custom / Lainnya</p>
            <p style={s.sectionSub}>Biaya operasional atau lapangan tanpa vendor spesifik</p>
          </div>
          <button style={s.addRowBtn} type="button" onClick={() => setCustomRows(r => [...r, emptyCustomRow()])}>
            <Plus size={14} /> Tambah Baris
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {customRows.map((row, idx) => (
            isMobile ? (
              <div key={row.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Item #{idx + 1}</span>
                  <button
                    style={{ ...s.deleteBtn, width: 30, height: 30, opacity: customRows.length === 1 ? 0.4 : 1 }}
                    type="button"
                    onClick={() => setCustomRows(r => r.filter(x => x.id !== row.id))}
                    disabled={customRows.length === 1}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <select style={s.select} value={row.expense_category} onChange={e => updateCustom(row.id, 'expense_category', e.target.value)}>
                    <option value="">— Kategori —</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input
                    style={s.input}
                    type="text"
                    inputMode="numeric"
                    placeholder="Jumlah (Rp)"
                    value={row.amount ? formatRupiah(row.amount) : ''}
                    onChange={e => updateCustom(row.id, 'amount', e.target.value.replace(/\D/g, ''))}
                  />
                </div>
                <input
                  style={s.input}
                  type="text"
                  placeholder="Keterangan..."
                  value={row.description}
                  onChange={e => updateCustom(row.id, 'description', e.target.value)}
                />
              </div>
            ) : (
              <div key={row.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '8px 10px', display: 'grid', gridTemplateColumns: '1.5fr 2fr 1.5fr auto', gap: 8, alignItems: 'center' }}>
                <select style={s.select} value={row.expense_category} onChange={e => updateCustom(row.id, 'expense_category', e.target.value)}>
                  <option value="">— Kategori —</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input
                  style={s.input}
                  type="text"
                  placeholder="Keterangan..."
                  value={row.description}
                  onChange={e => updateCustom(row.id, 'description', e.target.value)}
                />
                <input
                  style={s.input}
                  type="text"
                  inputMode="numeric"
                  placeholder="Jumlah (Rp)"
                  value={row.amount ? formatRupiah(row.amount) : ''}
                  onChange={e => updateCustom(row.id, 'amount', e.target.value.replace(/\D/g, ''))}
                />
                <button
                  style={{ ...s.deleteBtn, opacity: customRows.length === 1 ? 0.4 : 1 }}
                  type="button"
                  onClick={() => setCustomRows(r => r.filter(x => x.id !== row.id))}
                  disabled={customRows.length === 1}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )
          ))}
        </div>
      </div>

      {/* Total Summary */}
      <div style={s.summary}>
        <div>
          <span style={s.summaryLabel}>Total Pengeluaran</span>
          <p style={{ margin: '2px 0 0', fontSize: 11.5, color: '#64748b' }}>
            {filledItems} item siap disimpan
          </p>
        </div>
        <span style={s.summaryValue}>
          {total.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })}
        </span>
      </div>
    </div>
  );
}
