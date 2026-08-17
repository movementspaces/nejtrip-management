import React, { useState, useMemo } from 'react';
import { Download, ChevronRight, ChevronDown, Search, Trash2, Edit, MessageCircle, FileText, Calendar } from 'lucide-react';
import { displayValue, formatMessageNewParticipant } from '../utils.js';
import { money } from '../config.js';

const BLUE   = '#1e9dbf';
const ORANGE = '#f5921e';

const STATUS_COLOR_MAP = {
  'Selesai':           { background: '#dcfce7', color: '#15803d' },
  'Dalam Perjalanan':  { background: '#dbeafe', color: '#1d4ed8' },
  'Terkonfirmasi':     { background: '#fef9c3', color: '#a16207' },
  'Perencanaan':       { background: '#f3f4f6', color: '#4b5563' },
  'Batal':             { background: '#fee2e2', color: '#b91c1c' },
};

const s = {
  panel: {
    background: '#fff',
    border: '1px solid var(--color-tailadmin-stroke)',
    borderRadius: '12px',
    overflow: 'hidden',
    marginBottom: 24,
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
  bulkDeleteBtn: {
    background: '#fee2e2', border: '1.5px solid #fca5a5', borderRadius: 9,
    color: '#dc2626', cursor: 'pointer', fontWeight: 600, fontSize: 13,
    minHeight: 38, padding: '0 16px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  search: {
    background: '#f9fafb', border: '1px solid var(--color-tailadmin-stroke)', borderRadius: 9,
    color: '#111827', height: 38, padding: '0 12px', width: 200,
    fontSize: 13, outline: 'none', fontFamily: 'inherit',
  },

  /* Card Grid Layout */
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: 16,
    padding: 20,
  },
  tripCard: {
    background: '#fff',
    borderTopWidth: 1.5,
    borderTopStyle: 'solid',
    borderTopColor: '#e5e7eb',
    borderRightWidth: 1.5,
    borderRightStyle: 'solid',
    borderRightColor: '#e5e7eb',
    borderBottomWidth: 1.5,
    borderBottomStyle: 'solid',
    borderBottomColor: '#e5e7eb',
    borderLeftWidth: 4,
    borderLeftStyle: 'solid',
    borderLeftColor: '#e5e7eb',
    borderRadius: 12,
    padding: 16,
    cursor: 'pointer',
    transition: 'all .2s',
    position: 'relative',
    overflow: 'hidden',
    outline: 'none',
  },
  tripCardHover: {
    boxShadow: '0 4px 12px rgba(30,157,191,.15)',
    borderTopColor: BLUE,
    borderRightColor: BLUE,
    borderBottomColor: BLUE,
    transform: 'translateY(-2px)',
    outline: 'none',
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
    gridTemplateColumns: '1fr',
    gap: 12,
    marginTop: 16,
    paddingTop: 16,
    borderTop: '1px dashed #e5e7eb',
  },
  statBox: {
    background: '#f9fafb',
    padding: '8px 12px',
    borderRadius: 8,
  },
  statLabel: {
    fontSize: 10,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: 2,
    fontWeight: 600,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 700,
    color: '#111827',
  },
  emptyState: {
    padding: '40px 20px',
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 14,
  },

  /* Detail View Toolbar */
  detailToolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    borderBottom: '1px solid #e5e7eb',
    background: '#f9fafb',
    flexWrap: 'wrap',
    gap: 12,
  },
  backBtn: {
    background: '#fff', border: '1.5px solid #d1d5db', borderRadius: 9,
    color: '#374151', cursor: 'pointer', fontWeight: 600, fontSize: 13,
    minHeight: 38, padding: '0 16px', display: 'flex', alignItems: 'center', gap: 6,
  },
  detailTitleBox: {
    flex: 1,
  },
  detailTitle: { margin: 0, fontSize: 16, fontWeight: 700, color: '#111827' },
  detailSub: { margin: 0, fontSize: 12, color: '#6b7280' },
  
  /* Table Styles */
  wrap: { overflowX: 'auto', overflowY: 'auto', flex: 1, minHeight: 0 },
  table: { borderCollapse: 'collapse', width: '100%', minWidth: 1000 },
  th: {
    background: '#f9fafb', borderBottom: '1px solid var(--color-tailadmin-stroke)',
    color: '#6b7280', fontSize: 10, fontWeight: 700, letterSpacing: '.06em',
    padding: '12px 18px', textAlign: 'left', textTransform: 'uppercase', whiteSpace: 'nowrap',
    position: 'sticky', top: 0, zIndex: 10,
  },
  td: {
    borderBottom: '1px solid #f3f4f6',
    color: '#374151', fontSize: 12, padding: '12px 18px',
    whiteSpace: 'nowrap',
  },
  checkboxCell: {
    width: 40,
    textAlign: 'center',
  },
  checkbox: {
    width: 16, height: 16, cursor: 'pointer',
    accentColor: BLUE,
  },
  actionsCell: {
    display: 'flex', gap: 6, alignItems: 'center',
  },
  actionBtn: {
    border: 0, cursor: 'pointer',
    padding: '6px', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background .15s',
  },
  actionEdit: { background: '#eff6ff', color: '#3b82f6' },
  actionDelete: { background: '#fef2f2', color: '#ef4444' },
  actionWA: { background: '#f0fdf4', color: '#22c55e' },
  actionInvoice: { background: '#ffedd5', color: '#ea580c' },
};

const MONTH_NAMES = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

const getCategoryColor = (cat) => {
  if (cat === 'Private Trip') return { bg: '#f3e8ff', text: '#7e22ce' };
  if (cat === 'Open Trip') return { bg: '#e0f2fe', text: '#0369a1' };
  return { bg: '#e0e7ff', text: '#4338ca' };
};

const getTransportColor = (type) => {
  const t = (type || '').toLowerCase();
  if (t.includes('pelni')) return { bg: '#ecfdf5', text: '#047857' };
  if (t.includes('fastboat')) return { bg: '#cffafe', text: '#0e7490' };
  if (t.includes('pesawat')) return { bg: '#fef3c7', text: '#b45309' };
  return { bg: '#fef3c7', text: '#d97706' };
};

const getTransportHeaderBg = (type) => {
  const t = (type || '').toLowerCase();
  if (t.includes('pelni')) return '#059669'; // Emerald-600
  if (t.includes('fastboat')) return '#0284c7'; // Sky-600
  if (t.includes('pesawat')) return '#d97706'; // Amber-600
  return '#1e9dbf'; // Default BLUE
};

function TripCard({ trip, count, onClick }) {
  const [hover, setHover] = useState(false);
  
  const tripName = trip ? trip.trip_name : 'Trip Tidak Diketahui';
  const tripCode = trip && trip.trip_code ? trip.trip_code : '-';
  const sd = trip?.start_date ? new Date(trip.start_date + 'T00:00:00') : null;
  const ed = trip?.end_date ? new Date(trip.end_date + 'T00:00:00') : null;
  
  const rangeStr = sd && ed
    ? `${sd.getDate()} ${MONTH_NAMES[sd.getMonth()]} — ${ed.getDate()} ${MONTH_NAMES[ed.getMonth()]} ${ed.getFullYear()}`
    : 'Tanggal belum ditentukan';
    
  const monthStr = sd ? `${MONTH_NAMES[sd.getMonth()].toUpperCase()} ${sd.getFullYear()}` : 'TANGGAL';

  return (
    <div 
      style={{
        border: hover ? '2px solid #1e9dbf' : '2px solid #e5e7eb',
        borderRadius: 12,
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        background: '#fff',
        boxShadow: hover ? '0 4px 16px rgba(0, 0, 0, 0.08)' : '0 1px 3px rgba(0,0,0,0.07)',
        transform: hover ? 'translateY(-2px)' : 'none',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
    >
      <div style={{
        padding: '7px 12px',
        fontSize: 11,
        fontWeight: 800,
        letterSpacing: 1.5,
        color: 'white',
        background: getTransportHeaderBg(trip?.trip_type),
        textTransform: 'uppercase',
        textAlign: 'center'
      }}>
        {monthStr}
      </div>
      <div style={{ padding: '14px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 14, color: '#111827', fontWeight: 800, marginBottom: 4, lineHeight: 1.3 }}>
          {tripName}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12, alignItems: 'center' }}>
          {trip?.trip_category && (() => {
            const c = getCategoryColor(trip.trip_category);
            return (
              <span style={{ background: c.bg, color: c.text, padding: '2px 8px', borderRadius: 12, fontSize: 10, fontWeight: 700 }}>
                {trip.trip_category}
              </span>
            );
          })()}
          {trip?.trip_type && trip.trip_type !== trip.trip_category && (() => {
            const c = getTransportColor(trip.trip_type);
            return (
              <span style={{ background: c.bg, color: c.text, padding: '2px 8px', borderRadius: 12, fontSize: 10, fontWeight: 700 }}>
                {trip.trip_type}
              </span>
            );
          })()}
          {trip?.duration && (
            <span style={{ background: '#f3f4f6', color: '#4b5563', padding: '2px 8px', borderRadius: 12, fontSize: 10, fontWeight: 700 }}>
              {trip.duration}
            </span>
          )}
          <span style={{ color: '#9ca3af', fontSize: 11, fontWeight: 600 }}>
            {tripCode}
          </span>
        </div>
        
        <div style={{ fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
           <Calendar size={14} style={{color: '#1e9dbf', flexShrink: 0}} />
           <span>{rangeStr}</span>
        </div>
        
        <div style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px dashed #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 600 }}>Total Peserta</span>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#1e9dbf' }}>{count} Orang</span>
        </div>
      </div>
    </div>
  );
}

export function ParticipantsPanel({
  participants,
  trips,
  query,
  onQueryChange,
  onOpenCreateModal,
  onDelete,
  onDeleteMany,
  onEdit,
  onShowChatPreview,
  onSendInvoice,
  onProcessRefund,
  activeColumns,
  relationOptions
}) {
  const [selectedTripId, setSelectedTripId] = useState(() => {
    return localStorage.getItem('nejtrip_selectedTripId_participants') || null;
  });
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const [selectedTransport, setSelectedTransport] = useState('__all__');
  const [selectedDuration, setSelectedDuration] = useState('__all__');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortField, setSortField] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [expandedGroups, setExpandedGroups] = useState(new Set());

  const toggleGroup = (groupId) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  };

  React.useEffect(() => {
    if (selectedTripId) {
      localStorage.setItem('nejtrip_selectedTripId_participants', selectedTripId);
    } else {
      localStorage.removeItem('nejtrip_selectedTripId_participants');
    }
  }, [selectedTripId]);

  // Filter participants globally by query first
  const filteredParticipants = useMemo(() => {
    if (!query) return participants;
    const lowerQ = query.toLowerCase();
    return participants.filter(p => {
      return (
        (p.full_name && p.full_name.toLowerCase().includes(lowerQ)) ||
        (p.phone && p.phone.toLowerCase().includes(lowerQ)) ||
        (p.email && p.email.toLowerCase().includes(lowerQ)) ||
        (p.booking_source && p.booking_source.toLowerCase().includes(lowerQ))
      );
    });
  }, [participants, query]);

  // Group by trip
  const grouped = useMemo(() => {
    const groups = {};
    // Initialize groups for all trips so they show up even with 0 participants
    (trips || []).forEach(t => {
      groups[t.id] = { trip: t, participants: [], count: 0 };
    });

    filteredParticipants.forEach(p => {
      const tId = p.trip_id || 'unknown';
      if (!groups[tId]) groups[tId] = { trip: trips?.find(t => t.id === tId) || null, participants: [], count: 0 };
      groups[tId].participants.push(p);
      groups[tId].count += 1;
    });
    return groups;
  }, [filteredParticipants, trips]);

  // Handle master checkbox toggle
  const toggleAll = (tripId, checked) => {
    const newSet = new Set(selectedIds);
    const pList = grouped[tripId]?.participants || [];
    if (checked) {
      pList.forEach(p => newSet.add(p.id));
    } else {
      pList.forEach(p => newSet.delete(p.id));
    }
    setSelectedIds(newSet);
  };

  // Handle individual checkbox toggle
  const toggleOne = (id, checked) => {
    const newSet = new Set(selectedIds);
    if (checked) newSet.add(id);
    else newSet.delete(id);
    setSelectedIds(newSet);
  };

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    if (window.confirm(`Yakin ingin menghapus ${selectedIds.size} peserta yang dipilih?`)) {
      onDeleteMany(Array.from(selectedIds));
      setSelectedIds(new Set());
    }
  };

  const ActionButton = ({ icon: Icon, onClick, colorStyles, title }) => {
    return (
      <button 
        style={{
          ...s.actionBtn,
          ...colorStyles
        }}
        onClick={onClick}
        title={title}
        type="button"
      >
        <Icon size={14} />
      </button>
    );
  };

  // Render detail view if a trip is selected
  if (selectedTripId) {
    const trip = trips.find(t => t.id === selectedTripId);
    let pList = grouped[selectedTripId]?.participants || [];
    
    if (sortField) {
      pList.sort((a, b) => {
        let valA = a[sortField] ?? '';
        let valB = b[sortField] ?? '';
        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();
        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
    } else {
      // Sort by booking_ref so that reservations are grouped together
      pList.sort((a, b) => {
        const refA = a.booking_ref || 'Z';
        const refB = b.booking_ref || 'Z';
        if (refA < refB) return -1;
        if (refA > refB) return 1;
        return 0;
      });
    }

    const allSelected = pList.length > 0 && pList.every(p => selectedIds.has(p.id));
    const someSelected = pList.some(p => selectedIds.has(p.id));

    // Grouping by booking_ref
    const pGroupsMap = new Map();
    const groupedPList = [];

    pList.forEach(row => {
      const groupId = row.booking_ref || row.group_id;
      if (!groupId || groupId === '-') {
        groupedPList.push({ type: 'single', row });
      } else {
        if (!pGroupsMap.has(groupId)) {
          const groupObj = { type: 'group', group_id: groupId, rows: [] };
          pGroupsMap.set(groupId, groupObj);
          groupedPList.push(groupObj);
        }
        pGroupsMap.get(groupId).rows.push(row);
      }
    });

    const totalPages = Math.max(1, Math.ceil(groupedPList.length / pageSize));
    const validPage = Math.min(currentPage, totalPages);
    const paginatedPGroups = groupedPList.slice((validPage - 1) * pageSize, validPage * pageSize);

    const renderPTableRow = (row, index, isChild = false, groupInfo = null) => {
      const bgColor = isChild ? '#f8fafc' : (index % 2 === 0 ? '#ffffff' : '#fefbf5');
      const hoverColor = isChild ? '#f1f5f9' : '#f3f4f6';
      const isGroupParent = groupInfo?.isParent;
      const isExpanded = groupInfo?.isExpanded;
      const onToggleGroup = groupInfo?.toggleGroup;

      return (
        <React.Fragment key={row.id}>
        <tr 
          style={{ background: bgColor, transition: 'background .1s' }}
          onMouseEnter={e => e.currentTarget.style.background = hoverColor}
          onMouseLeave={e => e.currentTarget.style.background = bgColor}
        >
          <td style={{...s.td, ...s.checkboxCell}}>
            <input 
              type="checkbox" 
              style={s.checkbox}
              checked={selectedIds.has(row.id)}
              onChange={e => toggleOne(row.id, e.target.checked)}
            />
          </td>
          {activeColumns.map(col => {
            const value = displayValue(col, row[col.name], relationOptions || {}, row);
            
            let content;
            if (col.name === 'full_name' && isGroupParent) {
              content = (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', userSelect: 'none' }} onClick={onToggleGroup}>
                  {isExpanded ? <ChevronDown size={14} color="#6b7280" /> : <ChevronRight size={14} color="#6b7280" />}
                  <span style={{ fontWeight: 700, color: '#111827' }}>{value}</span>
                  <span style={{ background: '#e0e7ff', color: '#4338ca', fontSize: 10, padding: '2px 6px', borderRadius: 10, fontWeight: 700 }} title="Satu Rombongan">
                    +{groupInfo.childCount} Orang
                  </span>
                </div>
              );
            } else if (col.name === 'full_name' && isChild) {
              content = (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 20 }}>
                  <span style={{ borderLeft: '2px solid #cbd5e1', borderBottom: '2px solid #cbd5e1', height: 12, width: 8, display: 'inline-block', marginBottom: 4 }}></span>
                  <span>{value}</span>
                </div>
              );
            } else if (col.name === 'participant_status') {
              let bg = '#f3f4f6', color = '#4b5563';
              if (value === 'Isi formulir') { bg = '#eff6ff'; color = '#2563eb'; }
              else if (value === 'DP') { bg = '#fff7ed'; color = '#ea580c'; }
              else if (value === 'Lunas') { bg = '#f0fdf4'; color = '#16a34a'; }
              else if (value === 'Menunggu Refund') { bg = '#fdf4ff'; color = '#c026d3'; }
              else if (value === 'Batal' || value === 'Cancelled') { bg = '#fef2f2'; color = '#dc2626'; }
              else if (value === 'Batal & Refunded') { bg = '#f1f5f9'; color = '#475569'; }

              content = (
                <span style={{
                  backgroundColor: bg,
                  color: color,
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  fontSize: '11px',
                  fontWeight: '700',
                  display: 'inline-block',
                  whiteSpace: 'nowrap',
                  border: `1px solid ${color}30`
                }}>
                  {value || '-'}
                </span>
              );
            } else {
              content = value;
            }

            return (
              <td key={col.name} style={s.td}>
                {content}
              </td>
            );
          })}
          <td style={s.td}>
            <div style={s.actionsCell}>
              <button style={s.actionEdit} onClick={() => onEdit(row)} type="button" title="Edit"><Edit size={14} /></button>
              <button style={s.actionDelete} onClick={() => onDelete(row)} type="button" title="Hapus"><Trash2 size={14} /></button>
              {row.phone && (
                <button style={s.actionWA} type="button" title="WhatsApp"
                  onClick={() => {
                    if (trip) {
                      const encodedMessage = formatMessageNewParticipant(row, trip);
                      let normalized = String(row.phone).trim();
                      if (normalized.startsWith('0')) normalized = '+62' + normalized.substring(1);
                      if (!normalized.startsWith('+')) normalized = '+62' + normalized.replace(/[^0-9]/g, '');
                      else normalized = '+' + normalized.replace(/[^0-9]/g, '');
                      const phoneNumber = normalized.replace(/^\+/, '');
                      const waLink = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
                      
                      if (onShowChatPreview) {
                        onShowChatPreview({
                          title: `Pesan untuk ${row.full_name}`,
                          message: encodedMessage,
                          whatsappLink: waLink,
                        });
                      }
                    } else {
                      alert('Informasi trip tidak ditemukan untuk peserta ini.');
                    }
                  }} 
                ><MessageCircle size={14} /></button>
              )}
              {row.phone && row.participant_status && (row.participant_status === 'DP' || row.participant_status === 'Lunas') && (
                <button style={s.actionInvoice} type="button" title="Kirim Invoice"
                  onClick={() => onSendInvoice && onSendInvoice(row)} 
                ><FileText size={14} /></button>
              )}
            </div>
          </td>
        </tr>
        {row.participant_status === 'Menunggu Refund' && (
          <tr style={{ background: '#fffbeb', borderBottom: '1px solid #fde68a' }}>
            <td colSpan={activeColumns.length + 2} style={{ padding: '12px 16px' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ color: '#b45309', fontWeight: 600, fontSize: '13px' }}>
                  <i data-lucide="alert-circle" style={{width: 14, height: 14, display: 'inline-block', verticalAlign: '-2px', marginRight: 4}}></i> 
                  Pengajuan Refund:
                </div>
                <div style={{ background: 'white', border: '1px solid #fcd34d', borderRadius: '6px', padding: '6px 12px', fontSize: '13px', color: '#451a03', flex: 1, minWidth: '250px' }}>
                  Bank: <b style={{color: '#92400e'}}>{row.refund_bank || '-'}</b> &nbsp;|&nbsp; 
                  Rek: <b style={{color: '#92400e'}}>{row.refund_account || '-'}</b> &nbsp;|&nbsp; 
                  A.n: <b style={{color: '#92400e'}}>{row.refund_name || '-'}</b>
                </div>
                {row.refund_account && (
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(row.refund_account);
                      alert('Nomor rekening berhasil disalin!');
                    }} 
                    style={{ padding: '6px 12px', background: 'white', border: '1px solid #d97706', borderRadius: '6px', color: '#d97706', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Copy Rekening
                  </button>
                )}
                <button 
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (onProcessRefund) onProcessRefund(row);
                  }} 
                  style={{ padding: '6px 12px', background: '#d97706', border: 'none', borderRadius: '6px', color: 'white', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Tandai Selesai (Refunded)
                </button>
              </div>
            </td>
          </tr>
        )}
        </React.Fragment>
      );
    };

    return (
      <section style={s.panel}>
        <div style={s.detailToolbar}>
          <button style={s.backBtn} onClick={() => setSelectedTripId(null)} type="button">
            &larr; Kembali
          </button>
          <div style={s.detailTitleBox}>
            <h2 style={s.detailTitle}>{trip ? trip.trip_name : 'Trip Tidak Diketahui'}</h2>
            <p style={s.detailSub}>{pList.length} Peserta</p>
          </div>
          <div style={s.toolbarRight}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <select
                value={sortField}
                onChange={(e) => {
                  setSortField(e.target.value);
                  setCurrentPage(1);
                }}
                style={{
                  background: '#f9fafb',
                  border: '1px solid var(--color-tailadmin-stroke)',
                  borderRadius: 8,
                  padding: '6px 10px',
                  fontSize: 12,
                  color: '#374151',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                <option value="">Urutkan (Default)</option>
                {activeColumns.map(col => (
                  <option key={col.name} value={col.name}>{col.label}</option>
                ))}
              </select>
              {sortField && (
                <button
                  type="button"
                  onClick={() => setSortOrder(o => o === 'asc' ? 'desc' : 'asc')}
                  title={sortOrder === 'asc' ? 'Urutan: Naik (A-Z / 0-9)' : 'Urutan: Turun (Z-A / 9-0)'}
                  style={{
                    background: '#eff6ff',
                    border: '1.5px solid #bfdbfe',
                    borderRadius: 8,
                    padding: '6px 10px',
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#1d4ed8',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  {sortOrder === 'asc' ? '↑ A-Z' : '↓ Z-A'}
                </button>
              )}
            </div>
            {selectedIds.size > 0 && (
              <button style={s.bulkDeleteBtn} onClick={handleBulkDelete} type="button">
                <Trash2 size={16} /> Hapus {selectedIds.size} Pilihan
              </button>
            )}
            <button style={s.addBtn} onClick={() => onOpenCreateModal(selectedTripId)} type="button">
              + Tambah Peserta
            </button>
          </div>
        </div>

        <div style={s.wrap}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={{...s.th, ...s.checkboxCell}}>
                  <input 
                    type="checkbox" 
                    style={s.checkbox}
                    checked={allSelected}
                    ref={input => { if (input) input.indeterminate = someSelected && !allSelected; }}
                    onChange={e => toggleAll(selectedTripId, e.target.checked)}
                  />
                </th>
                {activeColumns.map(col => (
                  <th
                    key={col.name}
                    style={{ ...s.th, cursor: 'pointer', userSelect: 'none' }}
                    onClick={() => {
                      if (sortField === col.name) {
                        if (sortOrder === 'asc') setSortOrder('desc');
                        else setSortField('');
                      } else {
                        setSortField(col.name);
                        setSortOrder('asc');
                      }
                      setCurrentPage(1);
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span>{col.label}</span>
                      {sortField === col.name && (
                        <span style={{ color: '#1e9dbf', fontWeight: 'bold' }}>
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
                <th style={s.th}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {pList.length === 0 ? (
                <tr>
                  <td colSpan={activeColumns.length + 2} style={s.emptyState}>
                    Belum ada peserta untuk trip ini.
                  </td>
                </tr>
              ) : (
                paginatedPGroups.map((item, index) => {
                  if (item.type === 'single') {
                    return renderPTableRow(item.row, index);
                  } else {
                    const isExpanded = expandedGroups.has(item.group_id);
                    // Pastikan pendaftar utama berada di atas (memiliki kontak atau id terkecil)
                    const sortedRows = [...item.rows].sort((a, b) => {
                      const aHasContact = (a.phone || a.email) ? 1 : 0;
                      const bHasContact = (b.phone || b.email) ? 1 : 0;
                      if (aHasContact !== bHasContact) return bHasContact - aHasContact;
                      return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
                    });
                    
                    const mainRow = sortedRows[0];
                    const children = sortedRows.slice(1);
                    
                    return (
                      <React.Fragment key={item.group_id}>
                        {renderPTableRow(mainRow, index, false, { 
                          isParent: true, 
                          isExpanded, 
                          childCount: children.length, 
                          toggleGroup: () => toggleGroup(item.group_id) 
                        })}
                        {isExpanded && children.map((childRow) => (
                          renderPTableRow(childRow, index, true)
                        ))}
                      </React.Fragment>
                    );
                  }
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {pList.length > 0 && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 20px',
            borderTop: '1.5px solid #f3f4f6',
            background: '#fff',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: 13,
            color: '#4b5563',
            flexShrink: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ whiteSpace: 'nowrap' }}>
                Menampilkan {Math.min(groupedPList.length, (validPage - 1) * pageSize + 1)} - {Math.min(groupedPList.length, validPage * pageSize)} dari {groupedPList.length} peserta
              </span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                style={{
                  background: '#f9fafb',
                  border: '1px solid var(--color-tailadmin-stroke)',
                  borderRadius: 6,
                  padding: '4px 8px',
                  fontSize: 12,
                  color: '#111827',
                  cursor: 'pointer',
                }}
              >
                <option value={10}>10 / hal</option>
                <option value={15}>15 / hal</option>
                <option value={30}>30 / hal</option>
                <option value={50}>50 / hal</option>
                <option value={10000}>Semua</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={validPage <= 1}
                style={{
                  background: validPage <= 1 ? '#f3f4f6' : '#fff',
                  border: '1px solid #d1d5db',
                  borderRadius: 6,
                  padding: '6px 12px',
                  fontSize: 12,
                  fontWeight: 600,
                  color: validPage <= 1 ? '#9ca3af' : '#374151',
                  cursor: validPage <= 1 ? 'not-allowed' : 'pointer',
                }}
                type="button"
              >
                Sebelumnya
              </button>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#111827', padding: '0 4px' }}>
                Hal {validPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={validPage >= totalPages}
                style={{
                  background: validPage >= totalPages ? '#f3f4f6' : '#fff',
                  border: '1px solid #d1d5db',
                  borderRadius: 6,
                  padding: '6px 12px',
                  fontSize: 12,
                  fontWeight: 600,
                  color: validPage >= totalPages ? '#9ca3af' : '#374151',
                  cursor: validPage >= totalPages ? 'not-allowed' : 'pointer',
                }}
                type="button"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  // Render Master View (Cards)
  const groupEntries = Object.entries(grouped);
  
  // Group entries by Open Trip vs Private Trip
  const typeGroups = {
    'Open Trip': [],
    'Private Trip': []
  };
  
  // Available options for filters
  const availableMonths = {};
  const availableTransports = new Set();
  const availableDurations = new Set();
  let totalTripsCount = 0;

  groupEntries.forEach(([tripId, data]) => {
    // Sembunyikan trip yang pesertanya 0 JIKA user sedang melakukan pencarian query
    if (query && data.count === 0) return;
    
    // Jangan tampilkan 'unknown' trip jika count nya 0 (peserta tanpa trip)
    if (tripId === 'unknown' && data.count === 0) return;

    // Collect filter options
    if (data.trip?.trip_type) {
      const tType = data.trip.trip_type;
      if (tType !== 'Open Trip' && tType !== 'Private Trip') {
        availableTransports.add(tType);
      }
    }
    if (data.trip?.duration) availableDurations.add(data.trip.duration);

    // Hitung ketersediaan bulan
    const sd = data.trip?.start_date ? new Date(data.trip.start_date + 'T00:00:00') : null;
    const mKey = sd ? `${sd.getFullYear()}-${String(sd.getMonth() + 1).padStart(2, '0')}` : 'unknown';
    const mLabel = sd ? `${MONTH_NAMES[sd.getMonth()]} ${sd.getFullYear()}` : 'Belum Ditentukan';
    
    // Terapkan filter tambahan
    if (selectedTransport !== '__all__' && data.trip?.trip_type !== selectedTransport) return;
    if (selectedDuration !== '__all__' && data.trip?.duration !== selectedDuration) return;

    if (!availableMonths[mKey]) availableMonths[mKey] = { label: mLabel, count: 0 };
    availableMonths[mKey].count += 1;
    totalTripsCount += 1;

    // Terapkan filter bulan
    if (selectedMonth !== '__all__' && mKey !== selectedMonth) return;

    const tripCategory = (data.trip?.trip_category || '').toLowerCase();
    const tripType = (data.trip?.trip_type || '').toLowerCase();
    const tripName = (data.trip?.trip_name || '').toLowerCase();
    
    // Klasifikasikan berdasarkan kategori, tipe, atau nama
    if (tripCategory.includes('open') || tripType.includes('open') || tripName.includes('open')) {
      typeGroups['Open Trip'].push([tripId, data]);
    } else {
      typeGroups['Private Trip'].push([tripId, data]);
    }
  });

  // Sort each category by start_date descending
  Object.values(typeGroups).forEach(entries => {
    entries.sort(([idA, dataA], [idB, dataB]) => {
      if (idA === 'unknown') return 1;
      if (idB === 'unknown') return -1;
      const tA = dataA.trip;
      const tB = dataB.trip;
      if (!tA || !tB) return 0;
      return new Date(tB.start_date || 0) - new Date(tA.start_date || 0);
    });
  });

  // Hanya tampilkan kategori yang ada isinya
  const activeCategories = ['Open Trip', 'Private Trip'].filter(key => typeGroups[key].length > 0);

  return (
    <section style={s.panel}>
      <div style={s.toolbar}>
        <div>
          <h2 style={s.toolbarTitle}>Data Peserta Berdasarkan Trip</h2>
          <p style={s.toolbarSub}>{filteredParticipants.length} total peserta</p>
        </div>
        <div style={s.toolbarRight}>
          {selectedIds.size > 0 && (
            <button style={s.bulkDeleteBtn} onClick={handleBulkDelete} type="button">
              <Trash2 size={16} /> Hapus {selectedIds.size} Pilihan
            </button>
          )}
          <select 
            style={{...s.search, maxWidth: 160, cursor: 'pointer'}} 
            value={selectedTransport} 
            onChange={e => setSelectedTransport(e.target.value)}
          >
            <option value="__all__">Semua Transport</option>
            {Array.from(availableTransports).filter(Boolean).map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select 
            style={{...s.search, maxWidth: 140, cursor: 'pointer'}} 
            value={selectedDuration} 
            onChange={e => setSelectedDuration(e.target.value)}
          >
            <option value="__all__">Semua Durasi</option>
            {Array.from(availableDurations).filter(Boolean).map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <input
            style={s.search}
            value={query}
            onChange={e => onQueryChange(e.target.value)}
            placeholder="Cari nama, hp..."
            type="search"
          />
        </div>
      </div>
      
      {/* Month Filter Badges */}
      <div style={{ padding: '24px 20px 0', marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <button
          type="button"
          onClick={() => setSelectedMonth('__all__')}
          style={{
            padding: '8px 16px',
            borderRadius: 24,
            fontSize: 13,
            fontWeight: 700,
            border: `1.5px solid ${selectedMonth === '__all__' ? '#1e9dbf' : '#e5e7eb'}`,
            background: selectedMonth === '__all__' ? '#1e9dbf' : '#fff',
            color: selectedMonth === '__all__' ? '#fff' : '#374151',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            boxShadow: selectedMonth === '__all__' ? '0 3px 10px rgba(2,132,199,0.25)' : 'none'
          }}
        >
          Semua Bulan ({totalTripsCount})
        </button>
        {Object.entries(availableMonths).sort(([a],[b]) => b.localeCompare(a)).map(([mKey, mData]) => (
          <button
            key={mKey}
            type="button"
            onClick={() => setSelectedMonth(mKey)}
            style={{
              padding: '8px 16px',
              borderRadius: 24,
              fontSize: 13,
              fontWeight: 700,
              border: `1.5px solid ${selectedMonth === mKey ? '#1e9dbf' : '#e5e7eb'}`,
              background: selectedMonth === mKey ? '#1e9dbf' : '#fff',
              color: selectedMonth === mKey ? '#fff' : '#374151',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: selectedMonth === mKey ? '0 3px 10px rgba(2,132,199,0.25)' : 'none'
            }}
          >
            <Calendar size={14} style={{ display: 'inline-block', verticalAlign: 'text-bottom', marginRight: 4 }} /> {mData.label} ({mData.count})
          </button>
        ))}
      </div>

      {/* Legend Transport */}
      <div style={{ padding: '0 20px', marginBottom: 24, display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', fontSize: 12, color: '#6b7280' }}>
        <span style={{ fontWeight: 600 }}>Keterangan Warna Header (Tipe Transport):</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 12, height: 12, borderRadius: 3, background: '#059669' }}></div> Via Pelni
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 12, height: 12, borderRadius: 3, background: '#0284c7' }}></div> Via Fastboat
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 12, height: 12, borderRadius: 3, background: '#d97706' }}></div> Pesawat
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 12, height: 12, borderRadius: 3, background: '#1e9dbf' }}></div> Lainnya
        </div>
      </div>

      {activeCategories.length === 0 ? (
        <div style={s.emptyState}>
          Tidak ada peserta atau trip ditemukan.
        </div>
      ) : (
        <div style={{ padding: '0 20px 20px', display: 'flex', flexDirection: 'column', gap: 32, overflowY: 'auto' }}>
          {activeCategories.map(categoryName => (
            <div key={categoryName}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                  {categoryName}
                </h3>
                <div style={{ height: 1, flex: 1, background: '#e5e7eb' }}></div>
              </div>
              <div style={s.cardsGrid}>
                {typeGroups[categoryName].map(([tripId, { trip, count }]) => (
                  <TripCard 
                    key={tripId}
                    trip={trip}
                    count={count}
                    onClick={() => setSelectedTripId(tripId)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
