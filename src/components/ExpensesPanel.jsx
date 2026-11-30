import React, { useState, useEffect, useMemo } from 'react';
import { money } from '../config.js';
import { SearchableSelect } from './SearchableSelect.jsx';
import {
  ChevronRight, Trash2, Edit, Save, Plus, FileText,
  Calendar, Ship, Plane, Compass, SlidersHorizontal, ArrowLeft, Download, Eye, EyeOff,
} from 'lucide-react';

const BLUE = '#1e9dbf';
const ORANGE = '#f5921e';
const MONTH_NAMES = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

const getTransportCardTheme = (type) => {
  const t = (type || '').toLowerCase();
  if (t.includes('pelni')) return { bg: '#ecfdf5', border: '#a7f3d0', accent: '#059669' };
  if (t.includes('fastboat')) return { bg: '#f0f9ff', border: '#bae6fd', accent: '#0284c7' };
  if (t.includes('pesawat')) return { bg: '#fffbeb', border: '#fde68a', accent: '#d97706' };
  return { bg: '#f8fafc', border: '#e2e8f0', accent: BLUE };
};

const selectStyle = {
  background: '#fff',
  border: '1.5px solid #e5e7eb',
  borderRadius: 9,
  color: '#374151',
  fontSize: 12,
  fontWeight: 600,
  height: 38,
  padding: '0 10px',
  fontFamily: 'inherit',
  outline: 'none',
  cursor: 'pointer',
};

function exportCSV(rows, tripLabel) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const headers = ['Trip', 'Tanggal', 'Kategori', 'Vendor', 'Jumlah (Rp)', 'Catatan'].map(esc).join(',');
  const totalAmount = rows.reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const body = rows.map(r =>
    [tripLabel, r.expense_date || '-', r.expense_category || '-', r._vendorName || '-', Number(r.amount || 0), r.notes || '-']
      .map(esc)
      .join(',')
  );
  const metaLines = [
    esc(`LAPORAN PENGELUARAN - ${String(tripLabel).toUpperCase()}`),
    esc(`Jumlah Item: ${rows.length} | Diekspor: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`),
    '',
  ];
  const totalRow = ['', '', '', esc('TOTAL PENGELUARAN'), esc(totalAmount), ''].join(',');
  const csv = '\uFEFF' + [...metaLines, headers, ...body, '', totalRow].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pengeluaran_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ExpensesPanel({
  expenses = [],
  trips = [],
  vendors = [],
  query = '',
  onQueryChange = () => {},
  onOpenCreateModal = () => {},
  onBulkUpdate,
}) {
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingExpenses, setEditingExpenses] = useState([]);
  const [deletedExpenseIds, setDeletedExpenseIds] = useState([]);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, index: null, expense: null });

  const [statusFilter, setStatusFilter] = useState('__all__'); // '__all__' | 'has' | 'missing'
  const [selectedMonth, setSelectedMonth] = useState('__all__');
  const [selectedTransport, setSelectedTransport] = useState('__all__');
  const [hidePastTrips, setHidePastTrips] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const tripMap = useMemo(() => Object.fromEntries((trips || []).map(t => [t.id, t])), [trips]);
  const vendorMap = useMemo(() => Object.fromEntries((vendors || []).map(v => [v.id, v])), [vendors]);

  // Group all expenses by trip_id (or '__none__' for operational)
  const groups = useMemo(() => {
    const map = {};
    (expenses || []).forEach(e => {
      const key = e.trip_id ? `trip::${e.trip_id}` : '__none__';
      if (!map[key]) map[key] = [];
      map[key].push(e);
    });
    return map;
  }, [expenses]);

  // Restore selected trip from localStorage on first load
  useEffect(() => {
    if (!hasInitialized && (expenses.length > 0 || trips.length > 0)) {
      const saved = localStorage.getItem('expenses_selectedTrip');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const { key } = parsed;
          const updatedExpenses = groups[key] || [];
          if (updatedExpenses.length > 0 || key === '__none__') {
            setSelectedTrip({ ...parsed, expenses: updatedExpenses });
          } else {
            localStorage.removeItem('expenses_selectedTrip');
          }
        } catch (e) {
          localStorage.removeItem('expenses_selectedTrip');
        }
      }
      setHasInitialized(true);
    }
  }, [expenses, trips, hasInitialized, groups]);

  // Sync selectedTrip when expenses change
  useEffect(() => {
    if (selectedTrip && !isEditMode && hasInitialized) {
      const { key, trip } = selectedTrip;
      const updatedExpenses = groups[key] || [];
      const updated = { key, trip, expenses: updatedExpenses };
      setSelectedTrip(updated);
      localStorage.setItem('expenses_selectedTrip', JSON.stringify(updated));
    }
  }, [expenses, groups, hasInitialized, isEditMode]);

  const { hasCount, missingCount, pastCount, availableMonths, availableTransports, filteredTrips, showOperationalCard } = useMemo(() => {
    let has = 0;
    let missing = 0;
    let past = 0;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const isPastTrip = (t) => {
      if (!t) return false;
      if (t.status === 'Selesai') return true;
      const ref = t.end_date || t.start_date;
      return Boolean(ref && ref < todayStr);
    };
    const monthsMap = {};
    const transportsSet = new Set();
    const needle = (query || '').trim().toLowerCase();

    const list = (trips || [])
      .filter(trip => {
        if (!trip) return false;
        const pastFlag = isPastTrip(trip);
        if (pastFlag) past += 1;
        if (hidePastTrips && pastFlag) return false;
        const rows = groups[`trip::${trip.id}`] || [];
        const hasExp = rows.length > 0;
        if (hasExp) has += 1;
        else missing += 1;

        if (trip.trip_type) transportsSet.add(trip.trip_type);
        if (trip.start_date) {
          const d = new Date(trip.start_date + 'T00:00:00');
          if (!isNaN(d.getTime())) {
            const mKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            if (!monthsMap[mKey]) monthsMap[mKey] = { label: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`, count: 0 };
            monthsMap[mKey].count += 1;
          }
        }

        if (statusFilter === 'has' && !hasExp) return false;
        if (statusFilter === 'missing' && hasExp) return false;

        if (selectedMonth !== '__all__') {
          if (!trip.start_date) return false;
          const d = new Date(trip.start_date + 'T00:00:00');
          const mKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          if (mKey !== selectedMonth) return false;
        }
        if (selectedTransport !== '__all__' && trip.trip_type !== selectedTransport) return false;

        if (needle) {
          const tripMatch = `${trip.trip_name || ''} ${trip.trip_code || ''} ${trip.trip_type || ''}`.toLowerCase().includes(needle);
          const expMatch = rows.some(r => {
            const vName = vendorMap[r.vendor_id]?.vendor_name || '';
            return `${r.expense_category || ''} ${r.notes || ''} ${vName}`.toLowerCase().includes(needle);
          });
          if (!tripMatch && !expMatch) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aHas = (groups[`trip::${a.id}`] || []).length > 0 ? 1 : 0;
        const bHas = (groups[`trip::${b.id}`] || []).length > 0 ? 1 : 0;
        if (aHas !== bHas) return bHas - aHas;
        return (b.start_date || '').localeCompare(a.start_date || '');
      });

    const opRows = groups['__none__'] || [];
    const opMatch = opRows.length > 0 &&
      statusFilter !== 'missing' &&
      selectedMonth === '__all__' &&
      selectedTransport === '__all__' &&
      (!needle || 'tanpa trip operasional'.includes(needle) || opRows.some(r => `${r.expense_category || ''} ${r.notes || ''}`.toLowerCase().includes(needle)));

    return {
      hasCount: has,
      missingCount: missing,
      pastCount: past,
      availableMonths: monthsMap,
      availableTransports: Array.from(transportsSet).sort(),
      filteredTrips: list,
      showOperationalCard: opMatch,
    };
  }, [trips, groups, vendorMap, statusFilter, selectedMonth, selectedTransport, query, hidePastTrips]);

  const grandTotal = useMemo(
    () => (expenses || []).reduce((sum, r) => sum + Number(r.amount || 0), 0),
    [expenses]
  );

  function handleOpenDetail(key, trip) {
    const selected = { key, trip, expenses: groups[key] || [] };
    setSelectedTrip(selected);
    setIsEditMode(false);
    setEditingExpenses([]);
    localStorage.setItem('expenses_selectedTrip', JSON.stringify(selected));
  }

  function handleBackToCards() {
    setSelectedTrip(null);
    setIsEditMode(false);
    setEditingExpenses([]);
    localStorage.removeItem('expenses_selectedTrip');
  }

  function handleEnterEditMode(tripExpenses) {
    setIsEditMode(true);
    setEditingExpenses(tripExpenses.map(e => ({ ...e })));
    setDeletedExpenseIds([]);
  }

  function handleCancelEdit() {
    setIsEditMode(false);
    setEditingExpenses([]);
    setDeletedExpenseIds([]);
  }

  function handleAddNewRow() {
    setEditingExpenses(prev => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        trip_id: selectedTrip?.trip?.id || null,
        expense_type: selectedTrip?.trip ? 'Trip' : 'Operasional',
        expense_category: '',
        vendor_id: null,
        amount: '',
        expense_date: new Date().toISOString().split('T')[0],
        notes: '',
        _isNew: true,
      },
    ]);
  }

  function handleDeleteRow(index) {
    setDeleteConfirm({ isOpen: true, index, expense: editingExpenses[index] });
  }

  function confirmDelete() {
    const { index, expense } = deleteConfirm;
    if (expense && !expense._isNew && expense.id) {
      setDeletedExpenseIds(prev => [...prev, expense.id]);
    }
    setEditingExpenses(prev => prev.filter((_, i) => i !== index));
    setDeleteConfirm({ isOpen: false, index: null, expense: null });
  }

  function updateEditingExpense(index, field, value) {
    setEditingExpenses(prev => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  }

  function formatRupiah(val) {
    const n = Number(String(val).replace(/\D/g, '')) || 0;
    return n === 0 ? '' : n.toLocaleString('id-ID');
  }

  function parseRupiah(str) {
    return Number(String(str).replace(/\D/g, '')) || 0;
  }

  async function handleSaveBulkEdit() {
    if (!onBulkUpdate) return;
    const newExpenses = editingExpenses.filter(e => e._isNew);
    const existingExpenses = editingExpenses.filter(e => !e._isNew);

    const updates = existingExpenses.map(e => {
      const cleaned = { ...e };
      delete cleaned._isNew;
      return {
        ...cleaned,
        amount: typeof cleaned.amount === 'string' ? parseRupiah(cleaned.amount) : cleaned.amount,
      };
    });

    const inserts = newExpenses.map(e => {
      const cleaned = { ...e };
      delete cleaned.id;
      delete cleaned._isNew;
      return {
        ...cleaned,
        amount: typeof cleaned.amount === 'string' ? parseRupiah(cleaned.amount) : cleaned.amount,
      };
    });

    const success = await onBulkUpdate(updates, inserts, deletedExpenseIds);
    if (success !== false) {
      setIsEditMode(false);
      setEditingExpenses([]);
      setDeletedExpenseIds([]);
    }
  }

  // ── DETAIL VIEW ──
  if (selectedTrip) {
    const { trip, expenses: tripExpenses } = selectedTrip;
    const total = (isEditMode ? editingExpenses : tripExpenses).reduce(
      (sum, r) => sum + (typeof r.amount === 'string' ? parseRupiah(r.amount) : Number(r.amount || 0)),
      0
    );

    const label = trip
      ? `${trip.trip_code ? trip.trip_code + ' — ' : ''}${trip.trip_name || 'Trip'}`
      : 'Tanpa Trip (Operasional)';
    const subtitle = trip
      ? [trip.trip_type, trip.trip_category].filter(Boolean).join(' · ')
      : 'Pengeluaran operasional di luar trip';

    return (
      <>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Top Bar */}
          <div style={{
            background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 16, padding: isMobile ? 14 : 18,
            display: 'flex', flexDirection: 'column', gap: 12, boxShadow: '0 1px 4px rgba(0,0,0,.04)',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: '1 1 220px' }}>
                <button
                  type="button"
                  onClick={handleBackToCards}
                  style={{
                    background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 9,
                    color: '#334155', cursor: 'pointer', fontWeight: 700, fontSize: 12,
                    height: 36, padding: '0 12px', display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0,
                  }}
                >
                  <ArrowLeft size={14} /> Kembali
                </button>
                <div style={{ minWidth: 0 }}>
                  <h2 style={{ margin: 0, fontSize: isMobile ? 14 : 16, fontWeight: 700, color: '#0f172a', lineHeight: 1.3 }}>
                    {label}
                  </h2>
                  {subtitle && <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>{subtitle}</p>}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ background: '#e0f2fe', color: '#0369a1', borderRadius: 999, padding: '4px 10px', fontSize: 11, fontWeight: 700 }}>
                  {(isEditMode ? editingExpenses : tripExpenses).length} item
                </span>
                <span style={{ fontSize: 16, fontWeight: 800, color: BLUE }}>
                  {money.format(total)}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap', paddingTop: 10, borderTop: '1px solid #f1f5f9' }}>
              {!isEditMode ? (
                <>
                  <button
                    type="button"
                    onClick={() => exportCSV(tripExpenses.map(e => ({ ...e, _vendorName: vendorMap[e.vendor_id]?.vendor_name })), label)}
                    style={{
                      background: '#fff8f0', border: '1px solid #fed7aa', borderRadius: 9,
                      color: '#b45309', fontSize: 12, fontWeight: 700, height: 36, padding: '0 12px',
                      cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5,
                    }}
                  >
                    <Download size={13} /> Export
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEnterEditMode(tripExpenses)}
                    style={{
                      background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 9,
                      color: '#334155', fontSize: 12, fontWeight: 700, height: 36, padding: '0 12px',
                      cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5,
                    }}
                  >
                    <Edit size={13} /> Edit Massal
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCreateModal(trip?.id || null)}
                    style={{
                      background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0, borderRadius: 9,
                      color: '#fff', fontSize: 12, fontWeight: 700, height: 36, padding: '0 14px',
                      cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5,
                      boxShadow: '0 2px 8px rgba(30,157,191,.25)',
                    }}
                  >
                    <Plus size={14} /> Catat Pengeluaran
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    style={{
                      background: '#fff', border: '1px solid #cbd5e1', borderRadius: 9,
                      color: '#334155', fontSize: 12, fontWeight: 700, height: 36, padding: '0 12px', cursor: 'pointer',
                    }}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleAddNewRow}
                    style={{
                      background: '#10b981', border: 0, borderRadius: 9, color: '#fff',
                      fontSize: 12, fontWeight: 700, height: 36, padding: '0 12px', cursor: 'pointer',
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                    }}
                  >
                    <Plus size={14} /> Baris Baru
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveBulkEdit}
                    style={{
                      background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0, borderRadius: 9,
                      color: '#fff', fontSize: 12, fontWeight: 700, height: 36, padding: '0 14px', cursor: 'pointer',
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                    }}
                  >
                    <Save size={14} /> Simpan
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Items List: Mobile Cards vs Desktop Table */}
          <div style={{ background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 16, overflow: 'hidden' }}>
            {!isEditMode ? (
              tripExpenses.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 16px', color: '#94a3b8', fontSize: 13 }}>
                  Belum ada pengeluaran untuk trip ini. Klik <b>+ Catat Pengeluaran</b> untuk menambahkan.
                </div>
              ) : isMobile ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12 }}>
                  {tripExpenses.map((row, idx) => {
                    const vendor = vendorMap[row.vendor_id];
                    return (
                      <div key={`${row.id}-${idx}`} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>
                              {row.expense_category || 'Lainnya'}
                            </div>
                            <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                              {row.expense_date || '-'} {vendor?.vendor_name ? `· ${vendor.vendor_name}` : ''}
                            </div>
                          </div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: BLUE, whiteSpace: 'nowrap' }}>
                            {money.format(Number(row.amount || 0))}
                          </div>
                        </div>
                        {row.notes && (
                          <div style={{ fontSize: 12, color: '#475569', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '6px 9px' }}>
                            {row.notes}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        {['Tanggal', 'Kategori', 'Vendor', 'Catatan', 'Jumlah'].map(h => (
                          <th key={h} style={{
                            background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b',
                            fontSize: 11, fontWeight: 700, padding: '11px 14px', textAlign: 'left', textTransform: 'uppercase',
                          }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tripExpenses.map((row, idx) => (
                        <tr key={`${row.id}-${idx}`} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '11px 14px', fontSize: 12.5, color: '#475569', whiteSpace: 'nowrap' }}>{row.expense_date || '-'}</td>
                          <td style={{ padding: '11px 14px', fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{row.expense_category || '-'}</td>
                          <td style={{ padding: '11px 14px', fontSize: 13, color: '#334155' }}>{vendorMap[row.vendor_id]?.vendor_name || '-'}</td>
                          <td style={{ padding: '11px 14px', fontSize: 12.5, color: '#475569' }}>{row.notes || '-'}</td>
                          <td style={{ padding: '11px 14px', fontSize: 13.5, fontWeight: 700, color: BLUE, whiteSpace: 'nowrap' }}>
                            {money.format(Number(row.amount || 0))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : (
              /* Edit Mode */
              isMobile ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12 }}>
                  {editingExpenses.map((row, idx) => (
                    <div key={`edit-m-${row.id}-${idx}`} style={{
                      background: row._isNew ? '#ecfdf5' : '#fefce8',
                      border: `1px solid ${row._isNew ? '#a7f3d0' : '#fde68a'}`,
                      borderRadius: 12, padding: 12, display: 'flex', flexDirection: 'column', gap: 8,
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>
                          {row._isNew ? 'Baris Baru' : `Item #${idx + 1}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteRow(idx)}
                          style={{ background: '#fee2e2', border: 0, borderRadius: 7, color: '#dc2626', padding: '5px 8px', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700 }}
                        >
                          <Trash2 size={13} /> Hapus
                        </button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <input type="date" value={row.expense_date || ''} onChange={e => updateEditingExpense(idx, 'expense_date', e.target.value)} style={{ minHeight: 36, background: '#fff' }} />
                        <input type="text" inputMode="numeric" placeholder="Nominal (Rp)" value={formatRupiah(row.amount)} onChange={e => updateEditingExpense(idx, 'amount', e.target.value)} style={{ minHeight: 36, fontWeight: 700, color: BLUE, background: '#fff' }} />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <input type="text" placeholder="Kategori" value={row.expense_category || ''} onChange={e => updateEditingExpense(idx, 'expense_category', e.target.value)} style={{ minHeight: 36, background: '#fff' }} />
                        <SearchableSelect
                          value={row.vendor_id || ''}
                          onChange={val => updateEditingExpense(idx, 'vendor_id', val || null)}
                          placeholder="- Vendor -"
                          searchPlaceholder="Cari vendor..."
                          style={{ minHeight: 36, height: 36, fontSize: 12 }}
                          options={(vendors || []).map(v => ({ value: v.id, label: v.vendor_name }))}
                        />
                      </div>
                      <input type="text" placeholder="Catatan..." value={row.notes || ''} onChange={e => updateEditingExpense(idx, 'notes', e.target.value)} style={{ minHeight: 36, background: '#fff' }} />
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', minWidth: 760, borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        {['Tanggal', 'Kategori', 'Vendor', 'Catatan', 'Jumlah', ''].map((h, i) => (
                          <th key={i} style={{
                            background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b',
                            fontSize: 11, fontWeight: 700, padding: '10px 12px', textAlign: 'left', textTransform: 'uppercase',
                          }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {editingExpenses.map((row, idx) => (
                        <tr key={`edit-${row.id}-${idx}`} style={{ background: row._isNew ? '#ecfdf5' : '#fefce8', borderBottom: '1px solid #e2e8f0' }}>
                          <td style={{ padding: 8 }}><input type="date" value={row.expense_date || ''} onChange={e => updateEditingExpense(idx, 'expense_date', e.target.value)} style={{ minHeight: 34, background: '#fff' }} /></td>
                          <td style={{ padding: 8 }}><input type="text" placeholder="Kategori" value={row.expense_category || ''} onChange={e => updateEditingExpense(idx, 'expense_category', e.target.value)} style={{ minHeight: 34, background: '#fff' }} /></td>
                          <td style={{ padding: 8, minWidth: 160 }}>
                            <SearchableSelect
                              value={row.vendor_id || ''}
                              onChange={val => updateEditingExpense(idx, 'vendor_id', val || null)}
                              placeholder="- Pilih Vendor -"
                              searchPlaceholder="Cari vendor..."
                              style={{ minHeight: 34, height: 34, fontSize: 12 }}
                              options={(vendors || []).map(v => ({ value: v.id, label: v.vendor_name }))}
                            />
                          </td>
                          <td style={{ padding: 8 }}><input type="text" placeholder="Catatan" value={row.notes || ''} onChange={e => updateEditingExpense(idx, 'notes', e.target.value)} style={{ minHeight: 34, background: '#fff' }} /></td>
                          <td style={{ padding: 8 }}><input type="text" inputMode="numeric" placeholder="0" value={formatRupiah(row.amount)} onChange={e => updateEditingExpense(idx, 'amount', e.target.value)} style={{ minHeight: 34, fontWeight: 700, color: BLUE, background: '#fff' }} /></td>
                          <td style={{ padding: 8, textAlign: 'center' }}>
                            <button type="button" onClick={() => handleDeleteRow(idx)} style={{ background: '#fee2e2', border: 0, borderRadius: 6, color: '#dc2626', cursor: 'pointer', padding: '6px 8px', display: 'inline-flex' }}>
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}

            {/* Total Footer */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              background: 'linear-gradient(135deg,#e8f7fb,#fff8f0)', borderTop: '1px solid #bae6fd',
              padding: '12px 16px',
            }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Total Pengeluaran</span>
              <span style={{ fontSize: 17, fontWeight: 800, color: BLUE }}>{money.format(total)}</span>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {deleteConfirm.isOpen && (
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 10000 }}
            onClick={() => setDeleteConfirm({ isOpen: false, index: null, expense: null })}
          >
            <div style={{ background: '#fff', borderRadius: 14, maxWidth: 380, width: '100%', padding: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.28)' }} onClick={e => e.stopPropagation()}>
              <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Hapus Pengeluaran?</h3>
              <p style={{ margin: '0 0 18px', fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>
                {deleteConfirm.expense?._isNew
                  ? 'Baris baru ini akan dihapus dari daftar edit.'
                  : 'Item ini akan dihapus permanen setelah Anda klik Simpan.'}
              </p>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setDeleteConfirm({ isOpen: false, index: null, expense: null })} style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 8, color: '#334155', fontSize: 13, fontWeight: 600, padding: '8px 14px', cursor: 'pointer' }}>
                  Batal
                </button>
                <button type="button" onClick={confirmDelete} style={{ background: '#ef4444', border: 0, borderRadius: 8, color: '#fff', fontSize: 13, fontWeight: 700, padding: '8px 16px', cursor: 'pointer' }}>
                  Hapus
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // ── TRIP CARDS LIST VIEW ──
  const activeMobileFilterCount = (statusFilter !== '__all__' ? 1 : 0) + (selectedMonth !== '__all__' ? 1 : 0) + (selectedTransport !== '__all__' ? 1 : 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Topbar & Filters */}
      <div style={{
        background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 16, padding: isMobile ? '14px' : '16px 18px',
        boxShadow: '0 1px 4px rgba(0,0,0,.04)', display: 'flex', flexDirection: 'column', gap: 12,
      }}>
        {isMobile ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Pengeluaran Trip</h2>
                <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>{hasCount} terisi · {missingCount} belum ada</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenCreateModal(null)}
                style={{
                  background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0, borderRadius: 9,
                  color: '#fff', fontSize: 12, fontWeight: 700, height: 36, padding: '0 12px',
                  display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer',
                }}
              >
                <Plus size={14} /> Catat
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="search"
                placeholder="Cari trip atau biaya..."
                value={query}
                onChange={e => onQueryChange(e.target.value)}
                style={{ ...selectStyle, flex: 1, cursor: 'text' }}
              />
              <button
                type="button"
                onClick={() => setMobileFilterOpen(v => !v)}
                style={{
                  ...selectStyle, display: 'inline-flex', alignItems: 'center', gap: 5, padding: '0 12px',
                  background: mobileFilterOpen || activeMobileFilterCount > 0 ? '#e0f2fe' : '#fff',
                  color: mobileFilterOpen || activeMobileFilterCount > 0 ? '#0369a1' : '#374151',
                  borderColor: mobileFilterOpen || activeMobileFilterCount > 0 ? '#7dd3fc' : '#e5e7eb',
                }}
              >
                <SlidersHorizontal size={14} />
                Filter{activeMobileFilterCount > 0 ? ` (${activeMobileFilterCount})` : ''}
              </button>
            </div>

            {mobileFilterOpen && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, paddingTop: 4 }}>
                <button
                  type="button"
                  onClick={() => setStatusFilter(prev => prev === '__all__' ? 'has' : prev === 'has' ? 'missing' : '__all__')}
                  style={{ ...selectStyle, gridColumn: 'span 2', textAlign: 'left' }}
                >
                  Status: {statusFilter === 'has' ? `Sudah Ada (${hasCount})` : statusFilter === 'missing' ? `Belum Ada (${missingCount})` : 'Semua Trip'}
                </button>
                <select style={selectStyle} value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}>
                  <option value="__all__">Semua Bulan</option>
                  {Object.entries(availableMonths).sort(([a], [b]) => b.localeCompare(a)).map(([mKey, mData]) => (
                    <option key={mKey} value={mKey}>{mData.label} ({mData.count})</option>
                  ))}
                </select>
                <select style={selectStyle} value={selectedTransport} onChange={e => setSelectedTransport(e.target.value)}>
                  <option value="__all__">Semua Transport</option>
                  {availableTransports.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                {pastCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setHidePastTrips(v => !v)}
                    style={{
                      ...selectStyle, gridColumn: 'span 2', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                      borderColor: hidePastTrips ? '#cbd5e1' : '#16a34a',
                      background: hidePastTrips ? '#fff' : '#f0fdf4',
                      color: hidePastTrips ? '#475569' : '#15803d',
                    }}
                  >
                    {hidePastTrips ? <Eye size={13} /> : <EyeOff size={13} />}
                    {hidePastTrips ? `Tampilkan Trip Lewat (${pastCount})` : `Sembunyikan Trip Lewat (${pastCount})`}
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Pengeluaran Trip</h2>
              <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>
                {hasCount} trip terisi · {missingCount} belum ada · Total {money.format(grandTotal)}
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', flex: '1 1 auto', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setStatusFilter(prev => prev === '__all__' ? 'has' : prev === 'has' ? 'missing' : '__all__')}
                style={{
                  ...selectStyle,
                  borderColor: statusFilter !== '__all__' ? '#059669' : '#e5e7eb',
                  background: statusFilter !== '__all__' ? '#ecfdf5' : '#fff',
                  color: statusFilter !== '__all__' ? '#047857' : '#374151',
                }}
              >
                {statusFilter === 'has' ? `Sudah Ada (${hasCount})` : statusFilter === 'missing' ? `Belum Ada (${missingCount})` : `Semua Trip (${hasCount + missingCount})`}
              </button>
              {pastCount > 0 && (
                <button
                  type="button"
                  onClick={() => setHidePastTrips(v => !v)}
                  style={{
                    ...selectStyle,
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    borderColor: hidePastTrips ? '#cbd5e1' : '#16a34a',
                    background: hidePastTrips ? '#fff' : '#f0fdf4',
                    color: hidePastTrips ? '#475569' : '#15803d',
                  }}
                >
                  {hidePastTrips ? <Eye size={13} /> : <EyeOff size={13} />}
                  {hidePastTrips ? `Trip Lewat (${pastCount})` : `Sembunyikan Lewat (${pastCount})`}
                </button>
              )}
              <select style={{ ...selectStyle, maxWidth: 165 }} value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}>
                <option value="__all__">Semua Bulan</option>
                {Object.entries(availableMonths).sort(([a], [b]) => b.localeCompare(a)).map(([mKey, mData]) => (
                  <option key={mKey} value={mKey}>{mData.label} ({mData.count})</option>
                ))}
              </select>
              <select style={{ ...selectStyle, maxWidth: 150 }} value={selectedTransport} onChange={e => setSelectedTransport(e.target.value)}>
                <option value="__all__">Semua Transport</option>
                {availableTransports.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <input
                type="search"
                placeholder="Cari trip / biaya..."
                value={query}
                onChange={e => onQueryChange(e.target.value)}
                style={{ ...selectStyle, width: 175, cursor: 'text' }}
              />
              <button
                type="button"
                onClick={() => exportCSV((expenses || []).map(e => ({ ...e, _vendorName: vendorMap[e.vendor_id]?.vendor_name })), 'semua')}
                style={{
                  background: '#fff8f0', border: '1.5px solid #fdd8a8', borderRadius: 9,
                  color: '#a85e00', fontSize: 12, fontWeight: 700, height: 38, padding: '0 12px', cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                }}
              >
                <Download size={13} /> Export
              </button>
              <button
                type="button"
                onClick={() => onOpenCreateModal(null)}
                style={{
                  background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0, borderRadius: 9,
                  color: '#fff', fontSize: 12, fontWeight: 700, height: 38, padding: '0 14px', cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: 5, boxShadow: '0 2px 8px rgba(30,157,191,.25)',
                }}
              >
                <Plus size={14} /> Catat Pengeluaran
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Trip Cards Grid */}
      {filteredTrips.length === 0 && !showOperationalCard ? (
        <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8', fontSize: 13, background: '#fff', borderRadius: 16, border: '1px solid #e2eaed' }}>
          <FileText size={36} color="#cbd5e1" style={{ margin: '0 auto 8px' }} />
          <div>Tidak ada trip atau data pengeluaran yang cocok.</div>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
          gap: 14,
        }}>
          {showOperationalCard && (() => {
            const opRows = groups['__none__'] || [];
            const opTotal = opRows.reduce((sum, r) => sum + Number(r.amount || 0), 0);
            return (
              <div
                onClick={() => handleOpenDetail('__none__', null)}
                style={{
                  background: '#fff7ed', border: `1.5px solid ${ORANGE}`, borderRadius: 14,
                  padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10, cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#9a3412' }}>Operasional (Tanpa Trip)</div>
                    <div style={{ fontSize: 11, color: '#c2410c' }}>Biaya kantor, gaji, kasbon, dll.</div>
                  </div>
                  <span style={{ background: '#ffedd5', color: '#9a3412', borderRadius: 999, padding: '2px 8px', fontSize: 10, fontWeight: 700 }}>
                    {opRows.length} item
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 8, borderTop: '1px dashed #fdba74' }}>
                  <span style={{ fontSize: 15, fontWeight: 800, color: '#c2410c' }}>{money.format(opTotal)}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#c2410c', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    Lihat <ChevronRight size={14} />
                  </span>
                </div>
              </div>
            );
          })()}

          {filteredTrips.map(trip => {
            const rows = groups[`trip::${trip.id}`] || [];
            const hasExp = rows.length > 0;
            const total = rows.reduce((sum, r) => sum + Number(r.amount || 0), 0);
            const theme = getTransportCardTheme(trip.trip_type);
            const tLower = (trip.trip_type || '').toLowerCase();
            const TransportIcon = tLower.includes('pelni') ? Ship : tLower.includes('pesawat') ? Plane : Compass;

            const sd = trip.start_date ? new Date(trip.start_date + 'T00:00:00') : null;
            const ed = trip.end_date ? new Date(trip.end_date + 'T00:00:00') : null;
            const rangeStr = sd && ed
              ? `${sd.getDate()} ${MONTH_NAMES[sd.getMonth()]} — ${ed.getDate()} ${MONTH_NAMES[ed.getMonth()]} ${ed.getFullYear()}`
              : 'Tanggal belum ditentukan';

            return (
              <div
                key={trip.id}
                onClick={() => hasExp ? handleOpenDetail(`trip::${trip.id}`, trip) : onOpenCreateModal(trip.id)}
                style={{
                  background: theme.bg, border: `1.5px solid ${theme.border}`, borderRadius: 14,
                  padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10, cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', lineHeight: 1.35, minWidth: 0 }}>
                    {trip.trip_name || 'Unnamed Trip'}
                  </div>
                  <span style={{
                    flexShrink: 0,
                    background: hasExp ? '#dcfce7' : 'rgba(255,255,255,0.85)',
                    color: hasExp ? '#166534' : '#64748b',
                    border: `1px solid ${hasExp ? '#86efac' : '#e2e8f0'}`,
                    padding: '2px 8px', borderRadius: 999, fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap',
                  }}>
                    {hasExp ? `${rows.length} item` : 'Belum ada'}
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                  {trip.trip_type && (
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      background: theme.accent, color: '#fff',
                      padding: '3px 9px', borderRadius: 999, fontSize: 11, fontWeight: 700,
                    }}>
                      <TransportIcon size={12} />
                      <span>{trip.trip_type}</span>
                    </span>
                  )}
                  {trip.trip_code && (
                    <span style={{ color: '#64748b', fontSize: 11, fontWeight: 500 }}>{trip.trip_code}</span>
                  )}
                </div>

                <div style={{ fontSize: 12, fontWeight: 600, color: '#334155', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={13} style={{ color: theme.accent, flexShrink: 0 }} />
                  <span>{rangeStr}</span>
                </div>

                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
                  marginTop: 'auto', paddingTop: 8, borderTop: `1px dashed ${theme.border}`,
                }}>
                  {hasExp ? (
                    <>
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Total Biaya</div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: BLUE }}>{money.format(total)}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); onOpenCreateModal(trip.id); }}
                          style={{
                            background: '#fff', border: '1px solid #cbd5e1', borderRadius: 8,
                            color: '#0369a1', padding: '6px 10px', fontSize: 11.5, fontWeight: 700,
                            cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4,
                          }}
                        >
                          <Plus size={12} /> Tambah
                        </button>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleOpenDetail(`trip::${trip.id}`, trip); }}
                          style={{
                            background: BLUE, border: 0, borderRadius: 8,
                            color: '#fff', padding: '6px 11px', fontSize: 11.5, fontWeight: 700,
                            cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 3,
                          }}
                        >
                          Detail <ChevronRight size={13} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onOpenCreateModal(trip.id); }}
                      style={{
                        background: ORANGE, border: 0, borderRadius: 8, color: '#fff',
                        padding: '7px 12px', fontSize: 12, fontWeight: 700, width: '100%',
                        cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                      }}
                    >
                      <Plus size={14} /> Catat Pengeluaran
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
