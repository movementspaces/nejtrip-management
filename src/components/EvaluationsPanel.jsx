import React from 'react';
import { Trash2, Edit2 } from 'lucide-react';

const BLUE = '#1e9dbf';

const s = {
  panel: {
    background: '#fff',
    border: '1px solid var(--color-tailadmin-stroke)',
    borderRadius: '12px',
    overflow: 'hidden',
  },
  toolbar: {
    alignItems: 'center',
    borderBottom: '1px solid var(--color-tailadmin-stroke)',
    display: 'flex',
    justifyContent: 'space-between',
    padding: '16px 20px',
    gap: 12,
    flexWrap: 'wrap',
  },
  toolbarTitle: { fontSize: 15, fontWeight: 700, margin: 0, color: '#111827' },
  toolbarSub: { color: '#9ca3af', fontSize: 12, margin: '2px 0 0' },
  toolbarRight: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', flex: '1 1 auto', justifyContent: 'flex-end' },
  addBtn: {
    background: `linear-gradient(135deg,${BLUE},#27b5d8)`,
    border: 0, borderRadius: 9, boxShadow: `0 2px 8px rgba(30,157,191,.25)`,
    color: '#fff', cursor: 'pointer', fontWeight: 700, fontSize: 13,
    minHeight: 38, padding: '0 14px', whiteSpace: 'nowrap',
  },
  search: {
    background: '#f9fafb', border: '1px solid var(--color-tailadmin-stroke)', borderRadius: 9,
    color: '#111827', height: 38, padding: '0 12px', flex: '1 1 160px', minWidth: 140, maxWidth: 240,
    fontSize: 13, outline: 'none', fontFamily: 'inherit',
  },

  list: { display: 'grid', gap: 12, padding: 16 },
  card: {
    background: '#f9fafb',
    border: '1px solid var(--color-tailadmin-stroke)',
    borderRadius: 12,
    padding: '16px',
    transition: 'all .15s',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'start',
    marginBottom: 12,
  },
  tripInfo: {
    flex: 1,
  },
  tripCode: {
    fontSize: 13,
    fontWeight: 700,
    color: BLUE,
    margin: '0 0 4px',
  },
  tripName: {
    fontSize: 14,
    fontWeight: 600,
    color: '#111827',
    margin: '0 0 4px',
  },
  tripMeta: {
    fontSize: 11,
    color: '#9ca3af',
    margin: 0,
  },
  actions: {
    display: 'flex',
    gap: 6,
  },
  deleteBtn: {
    background: '#fef2f2',
    border: 0,
    borderRadius: 7,
    color: '#ef4444',
    cursor: 'pointer',
    padding: '6px 10px',
    fontSize: 12,
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  editBtn: {
    background: '#e0f2fe',
    border: 0,
    borderRadius: 7,
    color: BLUE,
    cursor: 'pointer',
    padding: '6px 10px',
    fontSize: 12,
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  notesSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTop: '1px solid #e5e7eb',
  },
  noteLabel: {
    fontSize: 10,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '.05em',
    color: '#6b7280',
    margin: '0 0 6px',
  },
  noteText: {
    fontSize: 13,
    color: '#374151',
    margin: '0 0 10px',
    lineHeight: 1.5,
    whiteSpace: 'pre-wrap',
  },
  emptyState: {
    padding: 40,
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 13,
  },
};

export function EvaluationsPanel({ evaluations = [], trips = [], query, onQueryChange, onOpenCreateModal, onDelete, onEdit }) {
  const tripMap = Object.fromEntries((trips || []).map(t => [t.id, t]));

  const filteredEvaluations = evaluations.filter(ev => {
    if (!query.trim()) return true;
    const needle = query.toLowerCase();
    const trip = tripMap[ev.trip_id];
    return (
      trip?.trip_code?.toLowerCase().includes(needle) ||
      trip?.trip_name?.toLowerCase().includes(needle) ||
      ev.notes?.toLowerCase().includes(needle)
    );
  });

  const parseNotes = (notes) => {
    if (!notes) return { kritik: '', saran: '' };
    const parts = notes.split('\n\n');
    const kritik = parts[0]?.replace('Kritik: ', '') || '';
    const saran = parts[1]?.replace('Saran: ', '') || '';
    return { kritik, saran };
  };

  return (
    <div style={s.panel}>
      {/* Toolbar */}
      <div style={s.toolbar}>
        <div>
          <h2 style={s.toolbarTitle}>Evaluasi Trip</h2>
          <p style={s.toolbarSub}>{filteredEvaluations.length} evaluasi</p>
        </div>
        <div style={s.toolbarRight}>
          <button style={s.addBtn} onClick={onOpenCreateModal} type="button">
            + Tambah Evaluasi
          </button>
          <input
            style={s.search}
            value={query}
            type="search"
            placeholder="Cari evaluasi…"
            onChange={e => onQueryChange(e.target.value)}
          />
        </div>
      </div>

      {/* List */}
      <div style={s.list}>
        {filteredEvaluations.length === 0 ? (
          <div style={s.emptyState}>
            {query ? 'Tidak ada evaluasi yang cocok dengan pencarian.' : 'Belum ada evaluasi. Klik "Tambah Evaluasi" untuk mulai.'}
          </div>
        ) : (
          filteredEvaluations.map(ev => {
            const trip = tripMap[ev.trip_id];
            const { kritik, saran } = parseNotes(ev.notes);

            return (
              <div
                key={ev.id}
                style={s.card}
                onMouseEnter={e => e.currentTarget.style.borderColor = BLUE}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}
              >
                <div style={s.cardHeader}>
                  <div style={s.tripInfo}>
                    {trip?.trip_code && <p style={s.tripCode}>{trip.trip_code}</p>}
                    <p style={s.tripName}>{trip?.trip_name || 'Trip tidak ditemukan'}</p>
                    <p style={s.tripMeta}>
                      {trip?.trip_type} • {trip?.trip_category}
                      {trip?.start_date && ` • ${trip.start_date}`}
                    </p>
                  </div>
                  <div style={s.actions}>
                    <button
                      style={s.editBtn}
                      onClick={() => onEdit(ev)}
                      type="button"
                      title="Edit evaluasi"
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    <button
                      style={s.deleteBtn}
                      onClick={() => onDelete(ev)}
                      type="button"
                      title="Hapus evaluasi"
                    >
                      <Trash2 size={14} /> Hapus
                    </button>
                  </div>
                </div>

                {(kritik || saran) && (
                  <div style={s.notesSection}>
                    {kritik && (
                      <div>
                        <p style={s.noteLabel}>Kritik</p>
                        <p style={s.noteText}>{kritik}</p>
                      </div>
                    )}
                    {saran && (
                      <div>
                        <p style={s.noteLabel}>Saran</p>
                        <p style={s.noteText}>{saran}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
