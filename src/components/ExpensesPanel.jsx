import React, { useState, useEffect } from 'react';
import { money } from '../config.js';
import { ChevronRight, Trash2, Edit, Save, Plus, FileText } from 'lucide-react';

const BLUE   = '#1e9dbf';
const ORANGE = '#f5921e';

const s = {
  panel: {
    background: '#fff',
    border: '1px solid var(--color-tailadmin-stroke)',
    borderRadius: '12px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    maxHeight: 'calc(100vh - 150px)',
  },
  toolbar: {
    alignItems: 'center',
    borderBottom: '1px solid var(--color-tailadmin-stroke)',
    display: 'flex',
    justifyContent: 'space-between',
    padding: '16px 20px',
    gap: 12,
    flexWrap: 'wrap',
    flexShrink: 0,
  },
  toolbarTitle: { fontSize: 15, fontWeight: 700, margin: 0, color: '#111827' },
  toolbarSub: { color: '#9ca3af', fontSize: 12, margin: '2px 0 0' },
  toolbarRight: { display: 'flex', alignItems: 'center', gap: 10 },
  addBtn: {
    background: `linear-gradient(135deg,${BLUE},#27b5d8)`,
    border: 0, borderRadius: 9, boxShadow: `0 2px 8px rgba(30,157,191,.25)`,
    color: '#fff', cursor: 'pointer', fontWeight: 700, fontSize: 13,
    minHeight: 38, padding: '0 16px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  backBtn: {
    background: '#f3f4f6', border: '1.5px solid #d1d5db', borderRadius: 9,
    color: '#374151', cursor: 'pointer', fontWeight: 600, fontSize: 13,
    minHeight: 38, padding: '0 16px', display: 'flex', alignItems: 'center', gap: 6,
  },
  search: {
    background: '#f9fafb', border: '1px solid var(--color-tailadmin-stroke)', borderRadius: 9,
    color: '#111827', height: 38, padding: '0 12px', width: 200,
    fontSize: 13, outline: 'none', fontFamily: 'inherit',
  },
  exportBtn: {
    background: '#fff8f0', border: '1.5px solid #fdd8a8', borderRadius: 9,
    color: '#a85e00', fontSize: 12, fontWeight: 600, height: 38,
    padding: '0 14px', cursor: 'pointer', whiteSpace: 'nowrap',
  },

  /* Card Grid Layout */
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: 16,
    padding: 20,
  },
  
  /* Trip Card */
  tripCard: {
    background: '#fff',
    border: '1px solid var(--color-tailadmin-stroke)',
    borderRadius: 12,
    padding: 16,
    cursor: 'pointer',
    transition: 'all .2s',
    position: 'relative',
    overflow: 'hidden',
    outline: 'none', // Remove black outline after click
  },
  tripCardHover: {
    boxShadow: '0 4px 12px rgba(30,157,191,.15)',
    borderColor: BLUE,
    transform: 'translateY(-2px)',
    outline: 'none', // Remove black outline after click
  },
  tripCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'start',
    marginBottom: 12,
  },
  tripCardTitle: {
    fontSize: 14,
    fontWeight: 700,
    color: '#111827',
    margin: '0 0 4px',
  },
  tripCardCode: {
    fontSize: 11,
    color: '#9ca3af',
    margin: 0,
  },
  tripCardChevron: {
    color: BLUE,
    transition: 'transform .2s',
  },
  tripCardStats: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTop: '1px solid #f3f4f6',
  },
  tripCardStat: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  tripCardStatLabel: {
    fontSize: 10,
    color: '#9ca3af',
    textTransform: 'uppercase',
    fontWeight: 600,
    letterSpacing: '.05em',
  },
  tripCardStatValue: {
    fontSize: 15,
    fontWeight: 800,
    color: BLUE,
  },
  tripCardCount: {
    background: '#e8f7fb',
    borderRadius: 999,
    color: '#0f7a96',
    fontSize: 11,
    fontWeight: 700,
    padding: '4px 12px',
    whiteSpace: 'nowrap',
  },

  /* Detail View */
  detailHeader: {
    background: 'linear-gradient(135deg, #f0f9fc, #fff8f0)',
    borderBottom: '1.5px solid #e5e7eb',
    padding: 20,
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: '#111827',
    margin: '0 0 6px',
  },
  detailSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    margin: 0,
  },
  detailToolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottom: '1px solid var(--color-tailadmin-stroke)',
    gap: 12,
    flexWrap: 'wrap',
  },
  detailStats: {
    display: 'flex',
    gap: 16,
    alignItems: 'center',
  },
  detailStatItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },

  /* Detail Table */
  detailTable: {
    width: '100%',
    minWidth: 800,
    borderCollapse: 'collapse',
  },
  detailTh: {
    background: '#f9fafb',
    borderBottom: '1.5px solid #e5e7eb',
    color: '#6b7280',
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '.06em',
    padding: '12px 16px',
    textAlign: 'left',
    textTransform: 'uppercase',
    position: 'sticky',
    top: 0,
    zIndex: 10,
  },
  detailTd: {
    borderBottom: '1px solid #f3f4f6',
    color: '#374151',
    fontSize: 13,
    padding: '12px 16px',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
  },
  detailTdAmount: {
    color: BLUE,
    fontWeight: 700,
    fontSize: 14,
  },
  
  actionsCell: {
    display: 'flex',
    gap: 6,
  },
  editBtn: {
    background: '#eff6ff',
    border: 0,
    borderRadius: 7,
    color: '#3b82f6',
    cursor: 'pointer',
    fontSize: 11,
    fontWeight: 600,
    padding: '6px 12px',
    transition: 'background .15s',
  },
  deleteBtn: {
    background: '#fef2f2',
    border: 0,
    borderRadius: 7,
    color: '#ef4444',
    cursor: 'pointer',
    fontSize: 11,
    fontWeight: 600,
    padding: '6px 12px',
    transition: 'background .15s',
  },
  
  emptyState: {
    textAlign: 'center',
    padding: 40,
    color: '#9ca3af',
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 12,
    opacity: 0.3,
  },
  emptyStateText: {
    fontSize: 14,
    fontWeight: 500,
  },

  /* Grand total */
  grandTotal: {
    alignItems: 'center',
    background: `linear-gradient(135deg,#e8f7fb,#fff8f0)`,
    border: `1.5px solid #b8e6f0`,
    borderRadius: 12,
    display: 'flex',
    justifyContent: 'space-between',
    margin: 16,
    padding: '12px 18px',
  },
  grandLabel: { color: '#6b7280', fontSize: 12, fontWeight: 600 },
  grandValue: { color: BLUE, fontSize: 18, fontWeight: 800 },
};

function exportCSV(rows, tripLabel) {
  const headers = 'Trip,Kategori,Vendor,Jumlah,Tanggal,Catatan';
  const body = rows.map(r =>
    [tripLabel, r.expense_category, r._vendorName || '', r.amount, r.expense_date, r.notes || '']
      .map(v => `"${String(v ?? '').replace(/"/g, '""')}"`)
      .join(',')
  ).join('\n');
  const csv = [headers, body].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pengeluaran_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ExpensesPanel({
  expenses, trips, vendors, query,
  onQueryChange, onOpenCreateModal, onBulkUpdate,
}) {
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingExpenses, setEditingExpenses] = useState([]);
  const [deletedExpenseIds, setDeletedExpenseIds] = useState([]); // Track IDs to delete from DB
  const [hasInitialized, setHasInitialized] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, index: null, expense: null });

  // Build lookup maps
  const tripMap  = Object.fromEntries((trips   || []).map(t => [t.id, t]));
  const vendorMap = Object.fromEntries((vendors || []).map(v => [v.id, v]));

  // Filter and group by trip only
  const groups = {};
  const needle = query.trim().toLowerCase();
  
  (expenses || []).forEach(e => {
    const trip = tripMap[e.trip_id];
    const key = e.trip_id ? `trip::${e.trip_id}` : '__none__';
    
    // Check if the expense passes the search needle
    const vendor = vendorMap[e.vendor_id];
    const matchesNeedle = !needle || (
      String(e.expense_category || '').toLowerCase().includes(needle) ||
      String(e.notes || '').toLowerCase().includes(needle) ||
      String(trip?.trip_name || '').toLowerCase().includes(needle) ||
      String(trip?.trip_code || '').toLowerCase().includes(needle) ||
      String(vendor?.vendor_name || '').toLowerCase().includes(needle)
    );
    
    if (!matchesNeedle) return;

    if (!groups[key]) groups[key] = [];
    groups[key].push(e);
  });

  // Initialize from localStorage on first load
  useEffect(() => {
    if (!hasInitialized && expenses.length > 0) {
      const saved = localStorage.getItem('expenses_selectedTrip');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const { key } = parsed;
          const updatedExpenses = groups[key] || [];
          
          // Only restore if the trip/key still has expenses
          if (updatedExpenses.length > 0 || key === '__none__') {
            setSelectedTrip({
              ...parsed,
              expenses: updatedExpenses
            });
          } else {
            // Clear if no longer valid
            localStorage.removeItem('expenses_selectedTrip');
          }
        } catch (e) {
          localStorage.removeItem('expenses_selectedTrip');
        }
      }
      setHasInitialized(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expenses, hasInitialized]);

  // Update selectedTrip when expenses change (after save)
  useEffect(() => {
    if (selectedTrip && !isEditMode && hasInitialized) {
      const { key, trip } = selectedTrip;
      const updatedExpenses = groups[key] || [];
      const updated = {
        key,
        trip,
        expenses: updatedExpenses
      };
      setSelectedTrip(updated);
      // Save to localStorage
      localStorage.setItem('expenses_selectedTrip', JSON.stringify(updated));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expenses]); // Re-run when expenses prop changes

  function handleCardClick(key, trip, event) {
    // Remove focus outline after click
    if (event && event.currentTarget) {
      event.currentTarget.blur();
    }
    const selected = { key, trip, expenses: groups[key] };
    setSelectedTrip(selected);
    setIsEditMode(false); // Reset edit mode when switching trips
    setEditingExpenses([]);
    
    // Save to localStorage
    localStorage.setItem('expenses_selectedTrip', JSON.stringify(selected));
  }

  function handleBackToCards() {
    setSelectedTrip(null);
    setIsEditMode(false);
    setEditingExpenses([]);
    
    // Clear from localStorage
    localStorage.removeItem('expenses_selectedTrip');
  }

  function handleEnterEditMode(tripExpenses) {
    setIsEditMode(true);
    // Clone expenses for editing
    setEditingExpenses(tripExpenses.map(e => ({ ...e })));
    // Reset deleted IDs
    setDeletedExpenseIds([]);
  }

  function handleCancelEdit() {
    setIsEditMode(false);
    setEditingExpenses([]);
    setDeletedExpenseIds([]);
  }

  function handleAddNewRow() {
    // Add empty row for new expense
    const newExpense = {
      id: `new-${Date.now()}`, // Temporary ID for new rows
      trip_id: selectedTrip?.trip?.id || null,
      expense_type: selectedTrip?.trip ? 'Trip' : 'Operasional',
      expense_category: '',
      vendor_id: null,
      amount: '',
      expense_date: new Date().toISOString().split('T')[0],
      notes: '',
      _isNew: true // Flag to identify new rows
    };
    setEditingExpenses([...editingExpenses, newExpense]);
  }

  function handleDeleteRow(index) {
    const expenseToDelete = editingExpenses[index];
    console.log('Opening delete modal for:', expenseToDelete);
    setDeleteConfirm({
      isOpen: true,
      index,
      expense: expenseToDelete
    });
  }

  function confirmDelete() {
    const { index, expense } = deleteConfirm;
    console.log('Confirming delete for index:', index);
    
    // If it's an existing expense (not new), track its ID for deletion
    if (!expense._isNew && expense.id) {
      console.log('Tracking expense ID for deletion:', expense.id);
      setDeletedExpenseIds([...deletedExpenseIds, expense.id]);
    }
    
    // Remove from editing state
    const updated = editingExpenses.filter((_, i) => i !== index);
    console.log('Updated expenses count:', updated.length);
    setEditingExpenses(updated);
    
    // Close modal
    setDeleteConfirm({ isOpen: false, index: null, expense: null });
  }

  function cancelDelete() {
    console.log('Canceling delete');
    setDeleteConfirm({ isOpen: false, index: null, expense: null });
  }

  function updateEditingExpense(index, field, value) {
    const updated = [...editingExpenses];
    updated[index] = { ...updated[index], [field]: value };
    setEditingExpenses(updated);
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
    
    // Separate new and existing expenses
    const newExpenses = editingExpenses.filter(e => e._isNew);
    const existingExpenses = editingExpenses.filter(e => !e._isNew);
    
    // Convert rupiah strings back to numbers and clean up
    const updates = existingExpenses.map(e => {
      const cleaned = { ...e };
      delete cleaned._isNew;
      return {
        ...cleaned,
        amount: typeof cleaned.amount === 'string' ? parseRupiah(cleaned.amount) : cleaned.amount
      };
    });
    
    const inserts = newExpenses.map(e => {
      const cleaned = { ...e };
      delete cleaned.id; // Remove temporary ID
      delete cleaned._isNew;
      return {
        ...cleaned,
        amount: typeof cleaned.amount === 'string' ? parseRupiah(cleaned.amount) : cleaned.amount
      };
    });
    
    // Pass deletedExpenseIds to handler
    const success = await onBulkUpdate(updates, inserts, deletedExpenseIds);
    
    // Exit edit mode if save successful
    if (success !== false) {
      setIsEditMode(false);
      setEditingExpenses([]);
      setDeletedExpenseIds([]);
    }
  }

  const groupKeys = Object.keys(groups).sort((a, b) => {
    if (a === '__none__') return 1;
    if (b === '__none__') return -1;
    const idA = a.replace('trip::', '');
    const idB = b.replace('trip::', '');
    const ta = tripMap[idA], tb = tripMap[idB];
    return (ta?.trip_code || '').localeCompare(tb?.trip_code || '');
  });

  const grandTotal = groupKeys.reduce((sum, key) => {
    const rows = groups[key];
    return sum + rows.reduce((s, r) => s + Number(r.amount || 0), 0);
  }, 0);

  // If a trip is selected, show detail view
  if (selectedTrip) {
    const { key, trip, expenses: tripExpenses } = selectedTrip;
    const total = tripExpenses.reduce((sum, r) => sum + Number(r.amount || 0), 0);
    
    let label = '';
    let subtitle = '';
    if (trip) {
      label = `${trip.trip_code ? trip.trip_code + ' — ' : ''}${trip.trip_name || 'Trip'}`;
      subtitle = [trip.trip_type, trip.trip_category].filter(Boolean).join(' · ');
    } else {
      label = 'Tanpa Trip';
      subtitle = 'Pengeluaran yang tidak terkait dengan trip tertentu';
    }

    return (
      <>
        <div style={s.panel}>
        {/* Detail Header */}
        <div style={s.detailHeader}>
          <h2 style={s.detailTitle}>{label}</h2>
          <p style={s.detailSubtitle}>{subtitle}</p>
        </div>

        {/* Detail Toolbar */}
        <div style={s.detailToolbar}>
          <button style={s.backBtn} onClick={handleBackToCards} type="button">
            ← Kembali
          </button>
          
          <div style={s.detailStats}>
            <div style={s.detailStatItem}>
              <span style={{ ...s.tripCardCount }}>{tripExpenses.length} item</span>
            </div>
            <div style={s.detailStatItem}>
              <span style={{ ...s.tripCardStatValue }}>{money.format(total)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            {!isEditMode ? (
              <button 
                style={s.addBtn}
                onClick={() => handleEnterEditMode(tripExpenses)}
                type="button"
              >
                <Edit size={16} />
                Edit
              </button>
            ) : (
              <>
                <button 
                  style={s.backBtn}
                  onClick={handleCancelEdit}
                  type="button"
                >
                  Batal
                </button>
                <button 
                  style={{
                    ...s.addBtn,
                    background: '#10b981',
                    boxShadow: '0 2px 8px rgba(16,185,129,.25)'
                  }}
                  onClick={handleAddNewRow}
                  type="button"
                >
                  <Plus size={16} />
                  Tambah Baris
                </button>
                <button 
                  style={s.addBtn}
                  onClick={handleSaveBulkEdit}
                  type="button"
                >
                  <Save size={16} />
                  Simpan
                </button>
              </>
            )}
          </div>
        </div>

        {/* Detail Table */}
        <div style={{ overflowX: 'auto', overflowY: 'auto', flex: 1, minHeight: 0 }}>
          <table style={s.detailTable}>
            <thead>
              <tr>
                <th style={s.detailTh}>Tanggal</th>
                <th style={s.detailTh}>Kategori</th>
                <th style={s.detailTh}>Vendor</th>
                <th style={s.detailTh}>Catatan</th>
                <th style={s.detailTh}>Jumlah</th>
                {isEditMode && <th style={{ ...s.detailTh, width: 60 }}></th>}
              </tr>
            </thead>
            <tbody>
              {!isEditMode ? (
                // Read-only view
                tripExpenses.map((row, idx) => {
                  const vendor = vendorMap[row.vendor_id];
                  const displayName = vendor?.vendor_name || '-';
                  
                  return (
                    <tr 
                      key={`${row.id}-${idx}`}
                      onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                      onMouseLeave={e => e.currentTarget.style.background = ''}
                    >
                      <td style={{ ...s.detailTd, whiteSpace: 'nowrap' }}>{row.expense_date || '-'}</td>
                      <td style={s.detailTd}>{row.expense_category || '-'}</td>
                      <td style={s.detailTd}>{displayName}</td>
                      <td style={s.detailTd}>{row.notes || '-'}</td>
                      <td style={{ ...s.detailTd, ...s.detailTdAmount, whiteSpace: 'nowrap' }}>
                        {money.format(Number(row.amount || 0))}
                      </td>
                    </tr>
                  );
                })
              ) : (
                // Edit mode - compact form (one row per expense)
                editingExpenses.map((row, idx) => {
                  const inputStyle = {
                    border: '1px solid #d1d5db',
                    borderRadius: 6,
                    padding: '6px 8px',
                    fontSize: 12,
                    width: '100%',
                    outline: 'none',
                    fontFamily: 'inherit',
                  };
                  
                  const selectStyle = {
                    ...inputStyle,
                    cursor: 'pointer',
                    backgroundColor: 'white',
                  };

                  const isNewRow = row._isNew;
                  const bgColor = isNewRow ? '#d1fae5' : '#fefce8';

                  return (
                    <tr key={`edit-${row.id}-${idx}`} style={{ background: bgColor }}>
                      <td style={{ ...s.detailTd, padding: '8px' }}>
                        <input
                          type="date"
                          style={inputStyle}
                          value={row.expense_date || ''}
                          onChange={(e) => updateEditingExpense(idx, 'expense_date', e.target.value)}
                        />
                      </td>
                      <td style={{ ...s.detailTd, padding: '8px' }}>
                        <input
                          type="text"
                          style={inputStyle}
                          placeholder="Kategori"
                          value={row.expense_category || ''}
                          onChange={(e) => updateEditingExpense(idx, 'expense_category', e.target.value)}
                        />
                      </td>
                      <td style={{ ...s.detailTd, padding: '8px' }}>
                        <select
                          style={selectStyle}
                          value={row.vendor_id || ''}
                          onChange={(e) => updateEditingExpense(idx, 'vendor_id', e.target.value || null)}
                        >
                          <option value="">- Pilih Vendor -</option>
                          {(vendors || []).map(v => (
                            <option key={v.id} value={v.id}>{v.vendor_name}</option>
                          ))}
                        </select>
                      </td>
                      <td style={{ ...s.detailTd, padding: '8px' }}>
                        <input
                          type="text"
                          style={inputStyle}
                          placeholder="Catatan"
                          value={row.notes || ''}
                          onChange={(e) => updateEditingExpense(idx, 'notes', e.target.value)}
                        />
                      </td>
                      <td style={{ ...s.detailTd, padding: '8px' }}>
                        <input
                          type="text"
                          style={{ ...inputStyle, fontWeight: 700, color: BLUE }}
                          placeholder="0"
                          value={formatRupiah(row.amount)}
                          onChange={(e) => updateEditingExpense(idx, 'amount', e.target.value)}
                        />
                      </td>
                      <td style={{ ...s.detailTd, padding: '8px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log('Delete button clicked, index:', idx);
                            handleDeleteRow(idx);
                          }}
                          style={{
                            background: '#fee2e2',
                            border: 'none',
                            borderRadius: 6,
                            color: '#ef4444',
                            cursor: 'pointer',
                            padding: '6px 8px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'background .15s'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#fecaca';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#fee2e2';
                          }}
                          title="Hapus baris"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Total Footer */}
        <div style={s.grandTotal}>
          <span style={s.grandLabel}>Total Pengeluaran</span>
          <span style={s.grandValue}>{money.format(total)}</span>
        </div>
      </div>

      {/* Delete Confirmation Modal - rendered outside panel */}
      {deleteConfirm.isOpen && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              cancelDelete();
            }
          }}
        >
          <div style={{
            background: 'white',
            borderRadius: '12px',
            maxWidth: 400,
            width: '90%',
            padding: 24,
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}
          onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700, color: '#111827' }}>
              Hapus Pengeluaran?
            </h3>
            <p style={{ margin: '0 0 24px', fontSize: 14, color: '#6b7280', lineHeight: 1.6 }}>
              {deleteConfirm.expense?._isNew 
                ? 'Baris baru ini akan dihapus dari form.'
                : 'Pengeluaran ini akan dihapus secara permanen saat Anda menyimpan perubahan.'
              }
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button
                onClick={cancelDelete}
                style={{
                  background: '#f3f4f6',
                  border: '1px solid #d1d5db',
                  borderRadius: 8,
                  color: '#374151',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                  padding: '10px 20px'
                }}
                type="button"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                style={{
                  background: '#ef4444',
                  border: 'none',
                  borderRadius: 8,
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                  padding: '10px 20px'
                }}
                type="button"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </>
    );
  }

  // Default: Card view
  return (
    <div style={s.panel}>
      {/* Toolbar */}
      <div style={s.toolbar}>
        <div>
          <h2 style={s.toolbarTitle}>Pengeluaran Trip</h2>
          <p style={s.toolbarSub}>{Object.values(groups).flat().length} item · {groupKeys.length} trip</p>
        </div>
        <div style={s.toolbarRight}>
          <button style={s.addBtn} onClick={onOpenCreateModal} type="button">+ Tambah</button>
          <input
            style={s.search} value={query} type="search"
            placeholder="Cari pengeluaran…"
            onChange={e => onQueryChange(e.target.value)}
          />
          <button style={s.exportBtn} type="button"
            onClick={() => exportCSV(Object.values(groups).flat().map(e => ({ ...e, _vendorName: vendorMap[e.vendor_id]?.vendor_name })), 'semua')}>
            ↓ Export
          </button>
        </div>
      </div>

      {/* Groups */}
      {groupKeys.length === 0 && (
        <div style={s.emptyState}>
          <div style={s.emptyStateIcon}>
            <FileText size={48} color="#d1d5db" />
          </div>
          <p style={s.emptyStateText}>Belum ada data pengeluaran.</p>
        </div>
      )}

      {/* Card Grid */}
      <div style={s.cardsGrid}>
        {groupKeys.map(key => {
          const rows = groups[key];
          const trip = key !== '__none__' ? tripMap[key.replace('trip::', '')] : null;
          const total = rows.reduce((sum, r) => sum + Number(r.amount || 0), 0);
          const isHovered = hoveredCard === key;

          let label = '';
          let subLabel = '';
          if (trip) {
            label = trip.trip_name || 'Trip';
            subLabel = trip.trip_code || '';
          } else {
            label = 'Tanpa Trip';
            subLabel = 'Operasional';
          }

          return (
            <div
              key={key}
              style={{
                ...s.tripCard,
                ...(isHovered ? s.tripCardHover : {}),
                ...(key === '__none__' ? { borderColor: ORANGE } : {})
              }}
              onClick={(e) => handleCardClick(key, trip, e)}
              onMouseEnter={() => setHoveredCard(key)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div style={s.tripCardHeader}>
                <div style={{ flex: 1 }}>
                  <h3 style={s.tripCardTitle}>{label}</h3>
                  {subLabel && <p style={s.tripCardCode}>{subLabel}</p>}
                </div>
                <ChevronRight 
                  size={20} 
                  style={{
                    ...s.tripCardChevron,
                    transform: isHovered ? 'translateX(4px)' : 'translateX(0)'
                  }}
                />
              </div>

              <div style={s.tripCardStats}>
                <div style={s.tripCardStat}>
                  <span style={s.tripCardStatLabel}>Total Item</span>
                  <span style={s.tripCardCount}>{rows.length} item</span>
                </div>
                <div style={s.tripCardStat}>
                  <span style={s.tripCardStatLabel}>Total Biaya</span>
                  <span style={s.tripCardStatValue}>{money.format(total)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Grand total */}
      {Object.values(groups).flat().length > 0 && (
        <div style={s.grandTotal}>
          <span style={s.grandLabel}>Total Semua Pengeluaran</span>
          <span style={s.grandValue}>{money.format(grandTotal)}</span>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm.isOpen && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000
          }}
          onClick={(e) => {
            // Close if clicking overlay
            if (e.target === e.currentTarget) {
              cancelDelete();
            }
          }}
        >
          <div style={{
            background: 'white',
            borderRadius: '12px',
            maxWidth: 400,
            width: '90%',
            padding: 24,
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            position: 'relative',
            zIndex: 10001
          }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700, color: '#111827' }}>
              Hapus Pengeluaran?
            </h3>
            <p style={{ margin: '0 0 24px', fontSize: 14, color: '#6b7280', lineHeight: 1.6 }}>
              {deleteConfirm.expense?._isNew 
                ? 'Baris baru ini akan dihapus dari form.'
                : 'Pengeluaran ini akan dihapus secara permanen saat Anda menyimpan perubahan.'
              }
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button
                onClick={cancelDelete}
                style={{
                  background: '#f3f4f6',
                  border: '1px solid #d1d5db',
                  borderRadius: 8,
                  color: '#374151',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                  padding: '10px 20px',
                  transition: 'background .15s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#e5e7eb'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#f3f4f6'}
                type="button"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                style={{
                  background: '#ef4444',
                  border: 'none',
                  borderRadius: 8,
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                  padding: '10px 20px',
                  transition: 'background .15s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#dc2626'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#ef4444'}
                type="button"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
