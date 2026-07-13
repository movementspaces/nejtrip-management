import React, { useState } from 'react';
import { money } from '../config.js';
import { ChevronRight } from 'lucide-react';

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
  backBtn: {
    background: '#f3f4f6', border: '1.5px solid #d1d5db', borderRadius: 9,
    color: '#374151', cursor: 'pointer', fontWeight: 600, fontSize: 13,
    minHeight: 38, padding: '0 16px', display: 'flex', alignItems: 'center', gap: 6,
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
    border: '1.5px solid #e5e7eb',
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
    borderBottom: '1.5px solid #f3f4f6',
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
  editAllBtn: {
    background: `linear-gradient(135deg,${BLUE},#27b5d8)`,
    border: 0,
    borderRadius: 8,
    color: '#fff',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 13,
    padding: '10px 20px',
    boxShadow: `0 2px 8px rgba(30,157,191,.25)`,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },

  /* Detail Table */
  detailTable: {
    width: '100%',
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
  },
  detailTd: {
    borderBottom: '1px solid #f3f4f6',
    color: '#374151',
    fontSize: 13,
    padding: '12px 16px',
    verticalAlign: 'middle',
  },
  detailTdAmount: {
    color: BLUE,
    fontWeight: 700,
    fontSize: 14,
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
  onQueryChange, onOpenCreateModal, onEdit, onDelete, onBulkEdit,
}) {
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);

  function handleCardClick(key, trip, event) {
    // Remove focus outline after click
    if (event && event.currentTarget) {
      event.currentTarget.blur();
    }
    setSelectedTrip({ key, trip, expenses: groups[key] });
  }

  function handleBackToCards() {
    setSelectedTrip(null);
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

          <button 
            style={s.editAllBtn}
            onClick={() => onBulkEdit && onBulkEdit({ type: 'trip', tripId: trip?.id, expenses: tripExpenses })}
            type="button"
          >
            ✎ Edit Semua Pengeluaran
          </button>
        </div>

        {/* Detail Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={s.detailTable}>
            <thead>
              <tr>
                <th style={s.detailTh}>Tanggal</th>
                <th style={s.detailTh}>Kategori</th>
                <th style={s.detailTh}>Vendor/Karyawan</th>
                <th style={s.detailTh}>Catatan</th>
                <th style={s.detailTh}>Jumlah</th>
              </tr>
            </thead>
            <tbody>
              {tripExpenses.map((row, idx) => {
                const vendor = vendorMap[row.vendor_id];
                const displayName = vendor?.vendor_name || row.expense_category || '-';
                
                return (
                  <tr 
                    key={`${row.id}-${idx}`}
                    onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}
                  >
                    <td style={{ ...s.detailTd, whiteSpace: 'nowrap' }}>{row.expense_date || '-'}</td>
                    <td style={s.detailTd}>
                      {row.vendor_id ? (
                        <span style={{ background: '#e8f7fb', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600, color: '#0f7a96' }}>
                          Vendor
                        </span>
                      ) : String(row.expense_category || '').toLowerCase().includes('gaji') ? (
                        <span style={{ background: '#fef3c7', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600, color: '#92400e' }}>
                          Gaji
                        </span>
                      ) : (
                        <span style={{ background: '#f3e8ff', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600, color: '#6b21a8' }}>
                          Custom
                        </span>
                      )}
                    </td>
                    <td style={s.detailTd}>{displayName}</td>
                    <td style={s.detailTd}>{row.notes || '-'}</td>
                    <td style={{ ...s.detailTd, ...s.detailTdAmount, whiteSpace: 'nowrap' }}>
                      {money.format(Number(row.amount || 0))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Total Footer */}
        <div style={s.grandTotal}>
          <span style={s.grandLabel}>Total Pengeluaran</span>
          <span style={s.grandValue}>{money.format(total)}</span>
        </div>
      </div>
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
          <div style={s.emptyStateIcon}>📊</div>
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
    </div>
  );
}
