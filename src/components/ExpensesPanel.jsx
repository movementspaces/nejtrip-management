import React, { useState } from 'react';
import { money } from '../config.js';

const BLUE   = '#1e9dbf';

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

  /* Category section header */
  categoryHeader: {
    alignItems: 'center',
    background: '#f0f9fc',
    borderLeft: `3px solid ${BLUE}`,
    cursor: 'pointer',
    display: 'grid',
    gridTemplateColumns: '1fr auto auto auto',
    gap: 16,
    padding: '10px 20px',
    paddingLeft: '28px',
    userSelect: 'none',
  },
  categoryName: { fontSize: 12, fontWeight: 700, color: '#374151' },

  /* Rows inside category */
  table: { borderCollapse: 'collapse', width: '100%', marginLeft: '28px' },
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

/**
 * Categorize rows by type:
 * - Vendor: has vendor_id
 * - Salary (Gaji): expense_category includes "Gaji" or employee approved_by exists
 * - Custom: everything else
 */
function categorizeRows(rows) {
  const vendor = [];
  const salary = [];
  const custom = [];

  rows.forEach(r => {
    if (r.vendor_id) {
      vendor.push(r);
    } else if (String(r.expense_category || '').toLowerCase().includes('gaji') || r.approved_by) {
      salary.push(r);
    } else {
      custom.push(r);
    }
  });

  return { vendor, salary, custom };
}

export function ExpensesPanel({
  expenses, trips, vendors, query,
  onQueryChange, onOpenCreateModal, onEdit, onDelete,
}) {
  const [openTrips, setOpenTrips] = useState({});
  const [openCategories, setOpenCategories] = useState({});

  function toggleTrip(key) {
    setOpenTrips(prev => ({ ...prev, [key]: !prev[key] }));
  }

  function toggleCategory(tripKey, category) {
    const fullKey = `${tripKey}::${category}`;
    setOpenCategories(prev => ({ ...prev, [fullKey]: !prev[fullKey] }));
  }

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

  function toggleAll() {
    const nextOpenTrips = {};
    const nextOpenCategories = {};
    const isAllOpen = Object.keys(openTrips).length === groupKeys.length;

    groupKeys.forEach(k => {
      nextOpenTrips[k] = !isAllOpen;
      if (!isAllOpen) {
        ['vendor', 'salary', 'custom'].forEach(cat => {
          nextOpenCategories[`${k}::${cat}`] = !isAllOpen;
        });
      }
    });

    setOpenTrips(nextOpenTrips);
    setOpenCategories(nextOpenCategories);
  }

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
          <button style={{ ...s.exportBtn, background: '#f0fdf4', border: '1.5px solid #bbf7d0', color: '#15803d' }}
            type="button" onClick={toggleAll}>
            Buka/Tutup
          </button>
        </div>
      </div>

      {/* Groups */}
      {groupKeys.length === 0 && (
        <p style={s.emptyRow}>Belum ada data pengeluaran.</p>
      )}

      {groupKeys.map(key => {
        const rows  = groups[key];
        const trip  = key !== '__none__' ? tripMap[key.replace('trip::', '')] : null;
        const total = rows.reduce((sum, r) => sum + Number(r.amount || 0), 0);
        const isOpen = openTrips[key] ?? false;

        let label;
        let subLabel = '';
        if (trip) {
          label = `${trip.trip_code ? trip.trip_code + ' — ' : ''}${trip.trip_name || 'Trip'}`;
          subLabel = `${[trip.trip_type, trip.trip_category].filter(Boolean).join(' · ')}${trip.start_date ? ` · ${trip.start_date}` : ''}`;
        } else {
          label = 'Tanpa Trip';
        }

        // Categorize rows by type
        const { vendor: vendorRows, salary: salaryRows, custom: customRows } = categorizeRows(rows);

        return (
          <div key={key} style={s.tripGroup}>
            {/* Trip header */}
            <div
              style={{ ...s.tripHeader, ...(key === '__none__' ? s.noTripHeader : {}) }}
              onClick={() => toggleTrip(key)}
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

            {/* Trip content - separate sections for vendor, salary, custom */}
            {isOpen && (
              <>
                {/* VENDOR SECTION */}
                {vendorRows.length > 0 && (
                  <div>
                    <div
                      style={s.categoryHeader}
                      onClick={() => toggleCategory(key, 'vendor')}
                    >
                      <p style={s.categoryName}>Vendor</p>
                      <span style={s.tripCount}>{vendorRows.length} item</span>
                      <span style={s.tripTotal}>{money.format(vendorRows.reduce((s, r) => s + Number(r.amount || 0), 0))}</span>
                      <span style={{ ...s.chevron, transform: openCategories[`${key}::vendor`] ? 'rotate(90deg)' : 'none' }}>▶</span>
                    </div>

                    {openCategories[`${key}::vendor`] && (
                      <table style={s.table}>
                        <thead>
                          <tr>
                            {['Vendor', 'Catatan', 'Tanggal', 'Jumlah', 'Aksi'].map(h => (
                              <th key={h} style={s.th}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {vendorRows.map(row => (
                            <tr key={`${row.id}-${row.amount}`}
                              onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                              onMouseLeave={e => e.currentTarget.style.background = ''}>
                              <td style={s.td}>{vendorMap[row.vendor_id]?.vendor_name || '-'}</td>
                              <td style={s.td}>{row.expense_category || '-'}</td>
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
                )}

                {/* SALARY SECTION */}
                {salaryRows.length > 0 && (
                  <div>
                    <div
                      style={s.categoryHeader}
                      onClick={() => toggleCategory(key, 'salary')}
                    >
                      <p style={s.categoryName}>Gaji</p>
                      <span style={s.tripCount}>{salaryRows.length} item</span>
                      <span style={s.tripTotal}>{money.format(salaryRows.reduce((s, r) => s + Number(r.amount || 0), 0))}</span>
                      <span style={{ ...s.chevron, transform: openCategories[`${key}::salary`] ? 'rotate(90deg)' : 'none' }}>▶</span>
                    </div>

                    {openCategories[`${key}::salary`] && (
                      <table style={s.table}>
                        <thead>
                          <tr>
                            {['Kategori', 'Catatan', 'Tanggal', 'Jumlah', 'Aksi'].map(h => (
                              <th key={h} style={s.th}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {salaryRows.map(row => (
                            <tr key={`${row.id}-${row.amount}`}
                              onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                              onMouseLeave={e => e.currentTarget.style.background = ''}>
                              <td style={s.td}>{row.expense_category || '-'}</td>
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
                )}

                {/* CUSTOM SECTION */}
                {customRows.length > 0 && (
                  <div>
                    <div
                      style={s.categoryHeader}
                      onClick={() => toggleCategory(key, 'custom')}
                    >
                      <p style={s.categoryName}>Custom</p>
                      <span style={s.tripCount}>{customRows.length} item</span>
                      <span style={s.tripTotal}>{money.format(customRows.reduce((s, r) => s + Number(r.amount || 0), 0))}</span>
                      <span style={{ ...s.chevron, transform: openCategories[`${key}::custom`] ? 'rotate(90deg)' : 'none' }}>▶</span>
                    </div>

                    {openCategories[`${key}::custom`] && (
                      <table style={s.table}>
                        <thead>
                          <tr>
                            {['Kategori', 'Catatan', 'Tanggal', 'Jumlah', 'Aksi'].map(h => (
                              <th key={h} style={s.th}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {customRows.map(row => (
                            <tr key={`${row.id}-${row.amount}`}
                              onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                              onMouseLeave={e => e.currentTarget.style.background = ''}>
                              <td style={s.td}>{row.expense_category || '-'}</td>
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
                )}
              </>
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
