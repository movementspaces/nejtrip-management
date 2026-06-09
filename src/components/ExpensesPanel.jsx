import React, { useState } from 'react';
import { money } from '../config.js';
import { extractBatch } from '../utils.js';

const BLUE   = '#1e9dbf';
const ORANGE = '#f5921e';

const s = {
  panel: {
    background: '#fff',
    border: '1.5px solid #e5e7eb',
    borderRadius: 16,
    overflow: 'hidden',
  },
  toolbar: {
    alignItems: 'center',
    borderBottom: '1.5px solid #f3f4f6',
    display: 'flex',
    justifyContent: 'space-between',
    padding: '16px 20px',
    gap: 12,
    flexWrap: 'wrap',
  },
  toolbarTitle: { fontSize: 15, fontWeight: 700, margin: 0, color: '#111827' },
  toolbarSub: { color: '#9ca3af', fontSize: 12, margin: '2px 0 0' },
  toolbarRight: { display: 'flex', alignItems: 'center', gap: 10 },
  addBtn: {
    background: `linear-gradient(135deg,${BLUE},#27b5d8)`,
    border: 0, borderRadius: 9, boxShadow: `0 2px 8px rgba(30,157,191,.25)`,
    color: '#fff', cursor: 'pointer', fontWeight: 700, fontSize: 13,
    minHeight: 38, padding: '0 16px',
  },
  search: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 9,
    color: '#111827', height: 38, padding: '0 12px', width: 200,
    fontSize: 13, outline: 'none', fontFamily: 'inherit',
  },
  exportBtn: {
    background: '#fff8f0', border: '1.5px solid #fdd8a8', borderRadius: 9,
    color: '#a85e00', fontSize: 12, fontWeight: 600, height: 38,
    padding: '0 14px', cursor: 'pointer', whiteSpace: 'nowrap',
  },

  /* Trip group */
  tripGroup: {
    borderBottom: '1.5px solid #f3f4f6',
  },
  tripHeader: {
    alignItems: 'center',
    background: '#f9fafb',
    cursor: 'pointer',
    display: 'grid',
    gridTemplateColumns: '1fr auto auto auto',
    gap: 16,
    padding: '13px 20px',
    userSelect: 'none',
  },
  tripName: { fontSize: 13, fontWeight: 700, color: '#111827' },
  tripCode: { fontSize: 11, color: '#9ca3af', marginTop: 2 },
  tripTotal: { color: BLUE, fontWeight: 800, fontSize: 14, whiteSpace: 'nowrap' },
  tripCount: {
    background: '#e8f7fb', borderRadius: 999, color: '#0f7a96',
    fontSize: 11, fontWeight: 700, padding: '3px 10px', whiteSpace: 'nowrap',
  },
  chevron: { color: '#9ca3af', fontSize: 14, transition: 'transform .2s', userSelect: 'none' },

  /* Rows inside trip */
  table: { borderCollapse: 'collapse', width: '100%' },
  th: {
    background: '#f9fafb', borderBottom: '1px solid #f3f4f6',
    color: '#9ca3af', fontSize: 10, fontWeight: 700,
    letterSpacing: '.06em', padding: '8px 16px',
    textAlign: 'left', textTransform: 'uppercase',
  },
  td: {
    borderBottom: '1px solid #f9fafb', color: '#374151',
    fontSize: 13, padding: '10px 16px', verticalAlign: 'middle',
  },
  actionsCell: { display: 'flex', gap: 6 },
  editBtn: {
    background: '#eff6ff', border: 0, borderRadius: 7, color: '#3b82f6',
    cursor: 'pointer', fontSize: 12, fontWeight: 600, padding: '4px 10px',
  },
  deleteBtn: {
    background: '#fef2f2', border: 0, borderRadius: 7, color: '#ef4444',
    cursor: 'pointer', fontSize: 12, fontWeight: 600, padding: '4px 10px',
  },
  emptyRow: { color: '#9ca3af', fontSize: 13, padding: '16px', textAlign: 'center' },

  /* No-trip group */
  noTripHeader: {
    background: '#fffbeb',
  },

  /* Grand total bar */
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
  onQueryChange, onOpenCreateModal, onEdit, onDelete,
}) {
  const [openGroups, setOpenGroups] = useState({});
  const [openSubGroups, setOpenSubGroups] = useState({});
  const [allOpen, setAllOpen] = useState(false);

  function toggleGroup(key) {
    setOpenGroups(prev => ({ ...prev, [key]: !prev[key] }));
  }

  function toggleSubGroup(key, subKey) {
    const fullKey = `${key}::${subKey}`;
    setOpenSubGroups(prev => ({ ...prev, [fullKey]: !prev[fullKey] }));
  }

  // Build lookup maps
  const tripMap  = Object.fromEntries((trips   || []).map(t => [t.id, t]));
  const vendorMap = Object.fromEntries((vendors || []).map(v => [v.id, v]));

  // Filter and group by batch for Pelni, or individual trip
  const groups = {};
  const subGroups = {}; // For Pelni batch, track individual trips
  const seenPelniKeys = new Set();
  const needle = query.trim().toLowerCase();
  
  (expenses || []).forEach(e => {
    const trip = tripMap[e.trip_id];
    let key, subKey;
    if (trip && trip.trip_type === 'Via Pelni') {
      const batch = extractBatch(trip.trip_name) || 'Tanpa Batch';
      key = `pelni::${batch}`;
      subKey = trip.id; // Track individual trip for sub-grouping
    } else {
      key = e.trip_id ? `individual::${e.trip_id}` : '__none__';
    }
    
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
    
    if (trip && trip.trip_type === 'Via Pelni') {
      const dupKey = `${key}::${e.expense_category}::${e.expense_date}::${e.vendor_id}::${e.amount}::${e.notes}`;
      if (!seenPelniKeys.has(dupKey)) {
        seenPelniKeys.add(dupKey);
        groups[key].push(e);
        // Track sub-group (individual trip within batch)
        if (!subGroups[key]) subGroups[key] = {};
        if (!subGroups[key][subKey]) subGroups[key][subKey] = [];
        subGroups[key][subKey].push(e);
      }
    } else {
      groups[key].push(e);
    }
  });

  const groupKeys = Object.keys(groups).sort((a, b) => {
    if (a === '__none__') return 1;
    if (b === '__none__') return -1;
    if (a.startsWith('pelni::') && b.startsWith('pelni::')) {
      return a.localeCompare(b, undefined, { numeric: true });
    }
    if (a.startsWith('pelni::')) return -1;
    if (b.startsWith('pelni::')) return 1;
    const idA = a.replace('individual::', '');
    const idB = b.replace('individual::', '');
    const ta = tripMap[idA], tb = tripMap[idB];
    return (ta?.trip_code || '').localeCompare(tb?.trip_code || '');
  });

  const grandTotal = groupKeys.reduce((sum, key) => {
    const rows = groups[key];
    return sum + rows.reduce((s, r) => s + Number(r.amount || 0), 0);
  }, 0);

  function toggleAll() {
    const next = !allOpen;
    setAllOpen(next);
    const state = {};
    const subState = {};
    groupKeys.forEach(k => {
      state[k] = next;
      if (k.startsWith('pelni::') && subGroups[k]) {
        Object.keys(subGroups[k]).forEach(subKey => {
          subState[`${k}::${subKey}`] = next;
        });
      }
    });
    setOpenGroups(state);
    setOpenSubGroups(subState);
  }

  return (
    <div style={s.panel}>
      {/* Toolbar */}
      <div style={s.toolbar}>
        <div>
          <h2 style={s.toolbarTitle}>Pengeluaran Trip</h2>
          <p style={s.toolbarSub}>{Object.values(groups).flat().length} item · {groupKeys.length} grup</p>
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
          <button style={{ ...s.exportBtn, background: '#f0fdf4', border: '1.5px solid #bbf7d0', color: '#15803d' }}
            type="button" onClick={toggleAll}>
            {allOpen ? 'Tutup Semua' : 'Buka Semua'}
          </button>
        </div>
      </div>

      {/* Groups */}
      {groupKeys.length === 0 && (
        <p style={s.emptyRow}>Belum ada data pengeluaran.</p>
      )}

      {groupKeys.map(key => {
        const rows  = groups[key];
        const isPelni = key.startsWith('pelni::');
        const trip  = !isPelni && key !== '__none__' ? tripMap[key.replace('individual::', '')] : null;
        
        const total = rows.reduce((sum, r) => sum + Number(r.amount || 0), 0);
        const isOpen = openGroups[key] ?? false;

        let label;
        let subLabel = '';
        if (isPelni) {
          const batchName = key.replace('pelni::', '');
          label = `Via Pelni — ${batchName}`;
          const count = (trips || []).filter(t => t.trip_type === 'Via Pelni' && extractBatch(t.trip_name) === batchName).length;
          subLabel = `Via Pelni · ${count} trip`;
        } else if (trip) {
          label = `${trip.trip_code ? trip.trip_code + ' — ' : ''}${trip.trip_name || 'Trip'}`;
          subLabel = `${[trip.trip_type, trip.trip_category].filter(Boolean).join(' · ')}${trip.start_date ? ` · ${trip.start_date}` : ''}`;
        } else {
          label = 'Tanpa Trip';
        }

        return (
          <div key={key} style={s.tripGroup}>
            {/* Group header */}
            <div
              style={{ ...s.tripHeader, ...(key === '__none__' ? s.noTripHeader : {}) }}
              onClick={() => toggleGroup(key)}
            >
              <div>
                <p style={s.tripName}>{label}</p>
                {subLabel && (
                  <p style={s.tripCode}>
                    {subLabel}
                  </p>
                )}
              </div>
              <span style={s.tripCount}>{rows.length} item</span>
              <span style={s.tripTotal}>{money.format(total)}</span>
              <span style={{ ...s.chevron, transform: isOpen ? 'rotate(90deg)' : 'none' }}>▶</span>
            </div>

            {/* For Pelni batch: show sub-groups (individual trips) */}
            {isPelni && isOpen && subGroups[key] && Object.keys(subGroups[key]).length > 0 && (
              <div>
                {Object.keys(subGroups[key]).map(subKey => {
                  const subTrip = tripMap[subKey];
                  const subRows = subGroups[key][subKey];
                  const subTotal = subRows.reduce((sum, r) => sum + Number(r.amount || 0), 0);
                  const subIsOpen = openSubGroups[`${key}::${subKey}`] ?? false;

                  return (
                    <div key={`${key}::${subKey}`} style={{ borderLeft: `3px solid ${BLUE}` }}>
                      {/* Sub-group header */}
                      <div
                        style={{
                          ...s.tripHeader,
                          background: '#f0f9fc',
                          paddingLeft: '28px',
                          cursor: 'pointer',
                        }}
                        onClick={() => toggleSubGroup(key, subKey)}
                      >
                        <div>
                          <p style={{ ...s.tripName, fontSize: 12 }}>
                            {subTrip?.trip_code ? subTrip.trip_code + ' — ' : ''}{subTrip?.trip_name || 'Trip'}
                          </p>
                          {subTrip?.start_date && (
                            <p style={s.tripCode}>{subTrip.start_date}</p>
                          )}
                        </div>
                        <span style={s.tripCount}>{subRows.length} item</span>
                        <span style={s.tripTotal}>{money.format(subTotal)}</span>
                        <span style={{ ...s.chevron, transform: subIsOpen ? 'rotate(90deg)' : 'none' }}>▶</span>
                      </div>

                      {/* Sub-group rows */}
                      {subIsOpen && (
                        <table style={s.table}>
                          <thead>
                            <tr>
                              {['Kategori', 'Vendor', 'Catatan', 'Tanggal', 'Jumlah', 'Aksi'].map(h => (
                                <th key={h} style={{ ...s.th, paddingLeft: '28px' }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {subRows.map(row => (
                              <tr key={`${row.id}-${row.amount}`}
                                onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                                onMouseLeave={e => e.currentTarget.style.background = ''}>
                                <td style={{ ...s.td, paddingLeft: '28px' }}>{row.expense_category || '-'}</td>
                                <td style={s.td}>{vendorMap[row.vendor_id]?.vendor_name || '-'}</td>
                                <td style={s.td}>{row.notes || '-'}</td>
                                <td style={{ ...s.td, whiteSpace: 'nowrap' }}>{row.expense_date || '-'}</td>
                                <td style={{ ...s.td, fontWeight: 700, color: BLUE, whiteSpace: 'nowrap' }}>
                                  {money.format(Number(row.amount || 0))}
                                </td>
                                <td style={s.td}>
                                  <div style={s.actionsCell}>
                                    <button style={s.editBtn} onClick={() => onEdit(row)} type="button">Edit</button>
                                    <button style={s.deleteBtn} onClick={() => onDelete(row)} type="button">Hapus</button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* For non-Pelni trips: show rows directly */}
            {!isPelni && isOpen && (
              <table style={s.table}>
                <thead>
                  <tr>
                    {['Kategori', 'Vendor', 'Catatan', 'Tanggal', 'Jumlah', 'Aksi'].map(h => (
                      <th key={h} style={s.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(row => (
                    <tr key={`${row.id}-${row.amount}`}
                      onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                      onMouseLeave={e => e.currentTarget.style.background = ''}>
                      <td style={s.td}>{row.expense_category || '-'}</td>
                      <td style={s.td}>{vendorMap[row.vendor_id]?.vendor_name || '-'}</td>
                      <td style={s.td}>{row.notes || '-'}</td>
                      <td style={{ ...s.td, whiteSpace: 'nowrap' }}>{row.expense_date || '-'}</td>
                      <td style={{ ...s.td, fontWeight: 700, color: BLUE, whiteSpace: 'nowrap' }}>
                        {money.format(Number(row.amount || 0))}
                      </td>
                      <td style={s.td}>
                        <div style={s.actionsCell}>
                          <button style={s.editBtn} onClick={() => onEdit(row)} type="button">Edit</button>
                          <button style={s.deleteBtn} onClick={() => onDelete(row)} type="button">Hapus</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        );
      })}

      {/* Grand total */}
      {Object.values(groups).flat().length > 0 && (
        <div style={s.grandTotal}>
          <span style={s.grandLabel}>Total Semua Pengeluaran</span>
          <span style={s.grandValue}>{money.format(grandTotal)}</span>
        </div>
      )}
    </div>
  );
}