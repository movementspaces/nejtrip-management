import React, { useState, useMemo } from 'react';
import { Download, ChevronRight, ChevronDown, Search, Trash2, Edit, MessageCircle, FileText, Calendar, Ship, Plane, Compass, Clock, SlidersHorizontal, Eye, EyeOff, Printer } from 'lucide-react';
import { displayValue, formatMessageNewParticipant, extractParticipantExtraField } from '../utils.js';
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
    maxHeight: 'calc(100dvh - 140px)',
  },
  toolbar: {
    alignItems: 'center',
    borderBottom: '1px solid var(--color-tailadmin-stroke)',
    display: 'flex',
    justifyContent: 'space-between',
    padding: '14px 16px',
    gap: 12,
    flexWrap: 'wrap',
    flexShrink: 0,
  },
  toolbarTitle: { fontSize: 15, fontWeight: 700, margin: 0, color: '#111827' },
  toolbarSub: { color: '#9ca3af', fontSize: 12, margin: '2px 0 0' },
  toolbarRight: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', flex: '1 1 auto', justifyContent: 'flex-end' },
  addBtn: {
    background: `linear-gradient(135deg,${BLUE},#27b5d8)`,
    border: 0, borderRadius: 9, boxShadow: `0 2px 8px rgba(30,157,191,.25)`,
    color: '#fff', cursor: 'pointer', fontWeight: 700, fontSize: 13,
    minHeight: 38, padding: '0 14px', whiteSpace: 'nowrap',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  bulkDeleteBtn: {
    background: '#fee2e2', border: '1.5px solid #fca5a5', borderRadius: 9,
    color: '#dc2626', cursor: 'pointer', fontWeight: 600, fontSize: 13,
    minHeight: 38, padding: '0 14px', whiteSpace: 'nowrap',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  search: {
    background: '#f9fafb', border: '1px solid var(--color-tailadmin-stroke)', borderRadius: 9,
    color: '#111827', height: 38, padding: '0 12px', flex: '1 1 150px', minWidth: 130, maxWidth: 220,
    fontSize: 13, outline: 'none', fontFamily: 'inherit',
  },

  /* Card Grid Layout */
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
    gap: 14,
    padding: 16,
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
  table: { borderCollapse: 'collapse', width: '100%', minWidth: 780 },
  th: {
    background: '#f8fafc', borderBottom: '1px solid var(--color-tailadmin-stroke)',
    color: '#64748b', fontSize: 10.5, fontWeight: 700, letterSpacing: '.05em',
    padding: '11px 12px', textAlign: 'left', textTransform: 'uppercase', whiteSpace: 'nowrap',
    position: 'sticky', top: 0, zIndex: 10,
  },
  td: {
    borderBottom: '1px solid #f1f5f9',
    color: '#334155', fontSize: 12.5, padding: '11px 12px',
    whiteSpace: 'nowrap',
  },
  checkboxCell: {
    width: 38,
    textAlign: 'center',
  },
  checkbox: {
    width: 16, height: 16, cursor: 'pointer',
    accentColor: BLUE,
  },
  actionsCell: {
    display: 'flex', gap: 5, alignItems: 'center', justifyContent: 'flex-start',
  },
  actionBtn: {
    border: '1px solid transparent', cursor: 'pointer',
    padding: '5px 9px', borderRadius: 7, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: 4, fontSize: 11.5, fontWeight: 600, lineHeight: 1.2, whiteSpace: 'nowrap',
    transition: 'all .15s',
  },
  actionEdit: { background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' },
  actionDelete: { background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' },
  actionWA: { background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' },
  actionInvoice: { background: '#fff7ed', color: '#ea580c', border: '1px solid #fed7aa' },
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

const getTransportCardTheme = (type) => {
  const t = (type || '').toLowerCase();
  if (t.includes('pelni')) return { bg: '#ecfdf5', border: '#a7f3d0', accent: '#059669', badgeBg: '#d1fae5', badgeText: '#065f46' };
  if (t.includes('fastboat')) return { bg: '#f0f9ff', border: '#bae6fd', accent: '#0284c7', badgeBg: '#e0f2fe', badgeText: '#075985' };
  if (t.includes('pesawat')) return { bg: '#fffbeb', border: '#fde68a', accent: '#d97706', badgeBg: '#fef3c7', badgeText: '#92400e' };
  return { bg: '#f8fafc', border: '#e2e8f0', accent: '#1e9dbf', badgeBg: '#e0f2fe', badgeText: '#0369a1' };
};

function TripCard({ trip, count, onClick }) {
  const [hover, setHover] = useState(false);

  const tripName = trip ? trip.trip_name : 'Trip Tidak Diketahui';
  const tripCode = trip && trip.trip_code ? trip.trip_code : '';
  const sd = trip?.start_date ? new Date(trip.start_date + 'T00:00:00') : null;
  const ed = trip?.end_date ? new Date(trip.end_date + 'T00:00:00') : null;

  const rangeStr = sd && ed
    ? `${sd.getDate()} ${MONTH_NAMES[sd.getMonth()]} — ${ed.getDate()} ${MONTH_NAMES[ed.getMonth()]} ${ed.getFullYear()}`
    : 'Tanggal belum ditentukan';

  const transportLabel = trip?.trip_type && trip?.trip_type !== trip?.trip_category ? trip.trip_type : null;
  const tLower = (transportLabel || '').toLowerCase();
  const TransportIcon = tLower.includes('pelni') ? Ship : tLower.includes('pesawat') ? Plane : Compass;
  const theme = getTransportCardTheme(trip?.trip_type);
  const hasParticipants = count > 0;

  return (
    <div
      style={{
        border: hover ? `1.5px solid ${theme.accent}` : `1.5px solid ${theme.border}`,
        borderRadius: 12,
        padding: '14px 16px',
        cursor: 'pointer',
        transition: 'all 0.18s ease',
        background: theme.bg,
        boxShadow: hover ? '0 4px 14px rgba(0, 0, 0, 0.08)' : '0 1px 2px rgba(0,0,0,0.03)',
        transform: hover ? 'translateY(-1px)' : 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: 9,
        height: '100%',
        opacity: hasParticipants ? 1 : 0.72,
      }}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div style={{ fontSize: 14, color: '#111827', fontWeight: 700, lineHeight: 1.35, minWidth: 0 }}>
          {tripName}
        </div>
        <span style={{
          flexShrink: 0,
          background: hasParticipants ? theme.badgeBg : 'rgba(255,255,255,0.8)',
          color: hasParticipants ? theme.badgeText : '#6b7280',
          border: `1px solid ${hasParticipants ? theme.border : '#e5e7eb'}`,
          padding: '3px 9px',
          borderRadius: 999,
          fontSize: 11,
          fontWeight: 700,
          whiteSpace: 'nowrap',
        }}>
          {count} Orang
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
        {transportLabel && (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            background: theme.accent,
            color: '#fff',
            padding: '3px 10px',
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '.01em',
          }}>
            <TransportIcon size={12} />
            <span>{transportLabel}</span>
          </span>
        )}
        {trip?.duration && (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            background: '#fff',
            color: '#374151',
            border: '1px solid #d1d5db',
            padding: '3px 8px',
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 700,
          }}>
            <Clock size={11} />
            <span>{trip.duration}</span>
          </span>
        )}
        {tripCode && (
          <span style={{ color: '#6b7280', fontSize: 11, fontWeight: 500 }}>{tripCode}</span>
        )}
      </div>

      <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'flex', alignItems: 'center', gap: 6, marginTop: 'auto', paddingTop: 4 }}>
        <Calendar size={13} style={{ color: theme.accent, flexShrink: 0 }} />
        <span>{rangeStr}</span>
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
  const [selectedMonth, setSelectedMonth] = useState('__all__');
  const [onlyWithParticipants, setOnlyWithParticipants] = useState(true);
  const [selectedTransport, setSelectedTransport] = useState('__all__');
  const [selectedDuration, setSelectedDuration] = useState('__all__');
  const [hidePastTrips, setHidePastTrips] = useState(true);
  const [detailStatusFilter, setDetailStatusFilter] = useState('__all__');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [activeMobileCardId, setActiveMobileCardId] = useState(null);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  React.useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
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
    const allTripParticipants = grouped[selectedTripId]?.participants || [];
    const detailColumns = activeColumns.filter(col => col.name !== 'trip_id');

    let pList = allTripParticipants.filter(p => {
      if (detailStatusFilter !== '__all__' && p.participant_status !== detailStatusFilter) return false;
      return true;
    });
    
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
          {detailColumns.map(col => {
            const value = displayValue(col, row[col.name], relationOptions || {}, row);
            
            let content;
            if (col.name === 'full_name' && isGroupParent && groupInfo.childCount > 0) {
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
            } else if (col.name === 'full_name') {
              content = <span style={{ fontWeight: 600, color: '#0f172a' }}>{value}</span>;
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
              <button
                style={{ ...s.actionBtn, ...s.actionEdit }}
                onClick={() => onEdit(row)}
                type="button"
                title="Edit data peserta"
              >
                <Edit size={13} />
                <span>Edit</span>
              </button>
              {row.phone && (
                <button
                  style={{ ...s.actionBtn, ...s.actionWA }}
                  type="button"
                  title="Kirim pesan WhatsApp"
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
                >
                  <MessageCircle size={13} />
                  <span>WA</span>
                </button>
              )}
              {row.phone && row.participant_status && (row.participant_status === 'DP' || row.participant_status === 'Lunas') && (
                <button
                  style={{ ...s.actionBtn, ...s.actionInvoice }}
                  type="button"
                  title="Kirim Invoice ke WhatsApp"
                  onClick={() => onSendInvoice && onSendInvoice(row)}
                >
                  <FileText size={13} />
                  <span>Invoice</span>
                </button>
              )}
              <button
                style={{ ...s.actionBtn, ...s.actionDelete, padding: '5px 7px' }}
                onClick={() => onDelete(row)}
                type="button"
                title="Hapus peserta"
                aria-label="Hapus peserta"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </td>
        </tr>
        {row.participant_status === 'Menunggu Refund' && (
          <tr style={{ background: '#fffbeb', borderBottom: '1px solid #fde68a' }}>
            <td colSpan={detailColumns.length + 2} style={{ padding: '12px 16px' }}>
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

    const getStatusColors = (st) => {
      if (st === 'Isi formulir') return { bg: '#eff6ff', color: '#2563eb' };
      if (st === 'DP') return { bg: '#fff7ed', color: '#ea580c' };
      if (st === 'Lunas') return { bg: '#f0fdf4', color: '#16a34a' };
      if (st === 'Menunggu Refund') return { bg: '#fdf4ff', color: '#c026d3' };
      if (st === 'Batal' || st === 'Cancelled') return { bg: '#fef2f2', color: '#dc2626' };
      if (st === 'Batal & Refunded') return { bg: '#f1f5f9', color: '#475569' };
      return { bg: '#f3f4f6', color: '#4b5563' };
    };

    const openWhatsAppPreview = (row) => {
      if (!trip) {
        alert('Informasi trip tidak ditemukan untuk peserta ini.');
        return;
      }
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
    };

    const renderPMobileCard = (row, isChild = false, groupInfo = null) => {
      const st = getStatusColors(row.participant_status);
      const isGroupParent = groupInfo?.isParent && groupInfo.childCount > 0;
      const isExpanded = groupInfo?.isExpanded;
      const isCardSelected = activeMobileCardId === row.id;
      const pkgCol = detailColumns.find(c => c.name === 'package_price');
      const priceText = pkgCol ? displayValue(pkgCol, row.package_price, relationOptions || {}, row) : '';

      return (
        <div
          key={row.id}
          onClick={() => setActiveMobileCardId(prev => prev === row.id ? null : row.id)}
          style={{
            background: isChild ? '#f8fafc' : '#fff',
            border: isCardSelected ? '1.5px solid #1e9dbf' : '1px solid #e2e8f0',
            borderLeft: isChild ? '3px solid #94a3b8' : (isCardSelected ? '1.5px solid #1e9dbf' : '1px solid #e2e8f0'),
            borderRadius: 12,
            padding: '12px 14px',
            marginLeft: isChild ? 12 : 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            cursor: 'pointer',
            boxShadow: isCardSelected ? '0 4px 12px rgba(30, 157, 191, 0.12)' : '0 1px 2px rgba(0,0,0,0.03)',
            transition: 'all 0.15s ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, minWidth: 0, flex: 1 }}>
              <input
                type="checkbox"
                style={{ ...s.checkbox, width: 16, height: 16, marginTop: 2, flexShrink: 0 }}
                checked={selectedIds.has(row.id)}
                onClick={e => e.stopPropagation()}
                onChange={e => toggleOne(row.id, e.target.checked)}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#111827', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span>{row.full_name || 'Unnamed'}</span>
                  {isGroupParent && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); groupInfo.toggleGroup(); }}
                      style={{
                        background: '#e0e7ff', color: '#4338ca', border: 0,
                        fontSize: 11, padding: '2px 8px', borderRadius: 999, fontWeight: 700,
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                      }}
                    >
                      +{groupInfo.childCount} Orang {isExpanded ? '▲' : '▼'}
                    </button>
                  )}
                </div>
                {row.booking_ref && (
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginTop: 1 }}>{row.booking_ref}</div>
                )}
              </div>
            </div>
            <span style={{
              backgroundColor: st.bg, color: st.color, border: `1px solid ${st.color}30`,
              padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0,
            }}>
              {row.participant_status || '-'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 12, color: '#475569', paddingLeft: 26 }}>
            <span style={{ truncate: true }}>{row.phone ? `WA: ${row.phone}` : (row.email || '—')}</span>
            {priceText && <span style={{ fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap' }}>{priceText}</span>}
          </div>

          {isCardSelected && (
            <div
              onClick={e => e.stopPropagation()}
              style={{
                marginTop: 4,
                paddingTop: 10,
                borderTop: '1px dashed #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              {(row.email || row.id_number) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 12, color: '#475569', background: '#f8fafc', padding: '8px 10px', borderRadius: 8 }}>
                  {row.email && <span style={{ wordBreak: 'break-all' }}>Email: <b>{row.email}</b></span>}
                  {row.id_number && <span>NIK: <b>{row.id_number}</b></span>}
                </div>
              )}
              {(() => {
                const hasWA = Boolean(row.phone);
                const hasInvoice = Boolean(row.phone && (row.participant_status === 'DP' || row.participant_status === 'Lunas'));
                const cols = hasWA && hasInvoice ? '1fr 1fr' : (hasWA ? 'repeat(3, 1fr)' : '1fr 1fr');
                const btnBase = {
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  height: 36,
                  padding: '0 10px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  width: '100%',
                };
                return (
                  <div style={{ display: 'grid', gridTemplateColumns: cols, gap: 8 }}>
                    <button style={{ ...s.actionEdit, ...btnBase }} onClick={() => onEdit(row)} type="button">
                      <Edit size={14} /> <span>Edit</span>
                    </button>
                    {hasWA && (
                      <button style={{ ...s.actionWA, ...btnBase }} type="button" onClick={() => openWhatsAppPreview(row)}>
                        <MessageCircle size={14} /> <span>WhatsApp</span>
                      </button>
                    )}
                    {hasInvoice && (
                      <button style={{ ...s.actionInvoice, ...btnBase }} type="button" onClick={() => onSendInvoice && onSendInvoice(row)}>
                        <FileText size={14} /> <span>Invoice</span>
                      </button>
                    )}
                    <button style={{ ...s.actionDelete, ...btnBase }} onClick={() => onDelete(row)} type="button">
                      <Trash2 size={14} /> <span>Hapus</span>
                    </button>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      );
    };

    const availableStatuses = Array.from(new Set(allTripParticipants.map(p => p.participant_status).filter(Boolean)));
    const activeDetailFilterCount = (detailStatusFilter !== '__all__' ? 1 : 0) + (sortField ? 1 : 0);

    const escCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const escHtml = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const handleExportParticipantsExcel = () => {
      const tripTitle = trip ? `${trip.trip_code ? trip.trip_code + ' - ' : ''}${trip.trip_name}` : 'Peserta Trip';
      const headers = [
        'No', 'Kode Booking', 'Nama Lengkap', 'No. KTP / NIK', 'No. WhatsApp', 'Email',
        'Jenis Kelamin', 'Kota Asal', 'Meeting Point', 'Nama Group', 'Nomer Fins',
        'Keberangkatan', 'Kepulangan (Add-On)', 'Harga Paket (Rp)',
        'Nominal DP (Rp)', 'Status Peserta', 'Alergi Makanan', 'Riwayat Penyakit', 'Kontak Darurat',
      ];
      let sumPrice = 0;
      let sumDp = 0;
      const rows = pList.map((p, idx) => {
        const price = Number(p.package_price || 0);
        const dp = Number(p.dp_amount || 0);
        sumPrice += price;
        sumDp += dp;
        return [
          idx + 1, p.booking_ref || '-', p.full_name || '-', p.id_number ? `'${p.id_number}` : '-',
          p.phone ? `'${p.phone}` : '-', p.email || '-', p.jenis_kelamin || '-', p.city || '-',
          p.meeting_point || '-', p.group_name || '-', extractParticipantExtraField(p, 'fins_size') || '-',
          extractParticipantExtraField(p, 'departure_flight') || '-', extractParticipantExtraField(p, 'return_flight') || '-',
          price, dp,
          p.participant_status || '-', p.alergi_makanan || '-', p.medical_history || '-', p.emergency_contact || '-',
        ].map(escCsv).join(',');
      });
      const meta = [
        escCsv(`DATA PESERTA TRIP - ${tripTitle.toUpperCase()}`),
        escCsv(`Periode: ${trip?.start_date || '-'} s/d ${trip?.end_date || '-'} | Total Peserta: ${pList.length} | Diekspor: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`),
        '',
      ];
      const totalRow = [
        '', '', escCsv(`TOTAL (${pList.length} Peserta)`), '', '', '', '', '', '', '', '', '', '',
        escCsv(sumPrice), escCsv(sumDp), '', '', '', '',
      ].join(',');
      const csv = '\uFEFF' + [...meta, headers.map(escCsv).join(','), ...rows, '', totalRow].join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeName = (trip?.trip_code || trip?.trip_name || 'peserta').replace(/[^a-zA-Z0-9_-]/g, '_');
      a.download = `peserta_${safeName}_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    };

    const handleExportParticipantsPdf = () => {
      const tripTitle = trip ? `${trip.trip_code ? trip.trip_code + ' — ' : ''}${trip.trip_name}` : 'Data Peserta Trip';
      const lunasCount = pList.filter(p => p.participant_status === 'Lunas').length;
      const dpCount = pList.filter(p => p.participant_status === 'DP').length;
      const rowsHtml = pList.map((p, idx) => `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td style="white-space:nowrap;">${escHtml(p.booking_ref || '-')}</td>
          <td><b>${escHtml(p.full_name || '-')}</b><br><span style="font-size:10px;color:#64748b;">${escHtml(p.jenis_kelamin || '')}${p.city ? ` · ${escHtml(p.city)}` : ''}</span></td>
          <td style="white-space:nowrap;">${escHtml(p.id_number || '-')}</td>
          <td style="white-space:nowrap;">${escHtml(p.phone || '-')}</td>
          <td>${escHtml(p.meeting_point || '-')}</td>
          <td>${escHtml(extractParticipantExtraField(p, 'fins_size') || '-')}</td>
          <td>${escHtml([extractParticipantExtraField(p, 'departure_flight') ? `Berangkat: ${extractParticipantExtraField(p, 'departure_flight')}` : '', extractParticipantExtraField(p, 'return_flight') ? `Pulang (Add-On): ${extractParticipantExtraField(p, 'return_flight')}` : ''].filter(Boolean).join(' · ') || '-')}</td>
          <td style="text-align:right;white-space:nowrap;">${money.format(Number(p.package_price || 0))}</td>
          <td style="text-align:center;"><b>${escHtml(p.participant_status || '-')}</b></td>
          <td>${escHtml([p.alergi_makanan && p.alergi_makanan !== '-' ? `Alergi: ${p.alergi_makanan}` : '', p.group_name ? `Grup: ${p.group_name}` : ''].filter(Boolean).join(' · ') || '-')}</td>
        </tr>
      `).join('');

      const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Data Peserta - ${escHtml(tripTitle)}</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; font-size: 11px; line-height: 1.4; margin: 0; }
    h1 { font-size: 16px; margin: 0 0 3px; color: #0f172a; }
    .sub { font-size: 11.5px; color: #0369a1; font-weight: 700; margin-bottom: 10px; }
    .stats { display: flex; gap: 12px; margin-bottom: 12px; font-size: 11px; }
    .stat { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 5px 10px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; vertical-align: top; }
    th { background: #f1f5f9; font-size: 10px; text-transform: uppercase; color: #334155; }
    tr { page-break-inside: avoid; }
  </style>
</head>
<body>
  <h1>Daftar Peserta Trip — ${escHtml(tripTitle)}</h1>
  <div class="sub">Periode: ${escHtml(trip?.start_date || '-')} s/d ${escHtml(trip?.end_date || '-')} · Dicetak ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
  <div class="stats">
    <div class="stat">Total Peserta: <b>${pList.length}</b></div>
    <div class="stat">Lunas: <b style="color:#16a34a;">${lunasCount}</b></div>
    <div class="stat">DP: <b style="color:#ea580c;">${dpCount}</b></div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:28px;text-align:center;">No</th>
        <th>Kode Booking</th>
        <th>Nama Lengkap</th>
        <th>No. KTP / NIK</th>
        <th>WhatsApp</th>
        <th>MEPO</th>
        <th>Fins</th>
        <th>Penerbangan / Add-On</th>
        <th style="text-align:right;">Harga Paket</th>
        <th style="text-align:center;">Status</th>
        <th>Catatan / Alergi</th>
      </tr>
    </thead>
    <tbody>${rowsHtml || '<tr><td colspan="11" style="text-align:center;color:#94a3b8;">Belum ada peserta</td></tr>'}</tbody>
  </table>
</body>
</html>`;
      const win = window.open('', '_blank', 'width=1050,height=720');
      if (!win) return alert('Popup diblokir browser.');
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 300);
    };

    return (
      <>
      {isMobile && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
          <button
            style={{ ...s.backBtn, background: '#fff', minHeight: 36, padding: '0 14px', fontSize: 13 }}
            onClick={() => { setSelectedTripId(null); setDetailStatusFilter('__all__'); setMobileFilterOpen(false); }}
            type="button"
          >
            &larr; Kembali
          </button>
          <button
            style={{ ...s.addBtn, minHeight: 36, padding: '0 14px', fontSize: 13 }}
            onClick={() => onOpenCreateModal(selectedTripId)}
            type="button"
          >
            + Tambah Peserta
          </button>
        </div>
      )}
      <section style={{ ...s.panel, maxHeight: isMobile ? 'none' : s.panel.maxHeight }}>
        {isMobile ? (
          <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--color-tailadmin-stroke)', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ minWidth: 0 }}>
                <h2 style={{ ...s.detailTitle, fontSize: 15, lineHeight: 1.3 }}>{trip ? trip.trip_name : 'Trip Tidak Diketahui'}</h2>
                <p style={s.detailSub}>{pList.length} dari {allTripParticipants.length} Peserta</p>
              </div>
              {selectedIds.size > 0 && (
                <button style={{ ...s.bulkDeleteBtn, minHeight: 34, padding: '0 10px', fontSize: 12, flexShrink: 0 }} onClick={handleBulkDelete} type="button">
                  <Trash2 size={14} /> Hapus ({selectedIds.size})
                </button>
              )}
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={handleExportParticipantsExcel}
                  style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, color: '#15803d', padding: '6px 9px', fontSize: 11.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  title="Export Excel (.csv)"
                >
                  <Download size={13} /> Excel
                </button>
                <button
                  type="button"
                  onClick={handleExportParticipantsPdf}
                  style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, color: '#1d4ed8', padding: '6px 9px', fontSize: 11.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  title="Cetak / Simpan PDF"
                >
                  <Printer size={13} /> PDF
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                style={{ ...s.search, flex: 1, minWidth: 0, maxWidth: 'none', height: 36 }}
                value={query}
                onChange={e => onQueryChange(e.target.value)}
                placeholder="Cari nama, hp..."
                type="search"
              />
              <button
                type="button"
                onClick={() => setMobileFilterOpen(v => !v)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  height: 36,
                  padding: '0 12px',
                  borderRadius: 9,
                  fontSize: 12,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  border: mobileFilterOpen || activeDetailFilterCount > 0 ? '1.5px solid #1e9dbf' : '1.5px solid #e5e7eb',
                  background: mobileFilterOpen || activeDetailFilterCount > 0 ? '#e0f2fe' : '#f9fafb',
                  color: mobileFilterOpen || activeDetailFilterCount > 0 ? '#0369a1' : '#374151',
                  cursor: 'pointer',
                }}
              >
                <SlidersHorizontal size={14} />
                <span>Filter</span>
                {activeDetailFilterCount > 0 && (
                  <span style={{
                    background: '#0284c7', color: '#fff', borderRadius: 999,
                    fontSize: 10, fontWeight: 700, padding: '1px 6px', lineHeight: 1.3,
                  }}>
                    {activeDetailFilterCount}
                  </span>
                )}
              </button>
            </div>

            {mobileFilterOpen && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 8,
                paddingTop: 8,
                borderTop: '1px solid #f1f5f9',
              }}>
                <select
                  value={detailStatusFilter}
                  onChange={(e) => { setDetailStatusFilter(e.target.value); setCurrentPage(1); }}
                  style={{ ...s.search, maxWidth: 'none', height: 36, fontSize: 12, background: '#fff' }}
                >
                  <option value="__all__">Semua Status</option>
                  {availableStatuses.map(st => <option key={st} value={st}>{st}</option>)}
                </select>
                <select
                  value={sortField}
                  onChange={(e) => { setSortField(e.target.value); setCurrentPage(1); }}
                  style={{ ...s.search, maxWidth: 'none', height: 36, fontSize: 12, background: '#fff' }}
                >
                  <option value="">Urutkan (Default)</option>
                  {detailColumns.map(col => (
                    <option key={col.name} value={col.name}>{col.label}</option>
                  ))}
                </select>
                {sortField && (
                  <button
                    type="button"
                    onClick={() => setSortOrder(o => o === 'asc' ? 'desc' : 'asc')}
                    style={{
                      gridColumn: activeDetailFilterCount > 0 ? 'span 1' : 'span 2',
                      background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: 8,
                      padding: '7px 10px', fontSize: 12, fontWeight: 700, color: '#1d4ed8', cursor: 'pointer',
                    }}
                  >
                    Urutan: {sortOrder === 'asc' ? '↑ A-Z' : '↓ Z-A'}
                  </button>
                )}
                {activeDetailFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setDetailStatusFilter('__all__');
                      setSortField('');
                      setCurrentPage(1);
                    }}
                    style={{
                      gridColumn: sortField ? 'span 1' : 'span 2',
                      padding: '7px 10px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 600,
                      background: '#fee2e2',
                      color: '#b91c1c',
                      border: '1px solid #fecaca',
                    }}
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
        <div style={{ ...s.detailToolbar, padding: '16px 20px' }}>
          <button style={s.backBtn} onClick={() => { setSelectedTripId(null); setDetailStatusFilter('__all__'); }} type="button">
            &larr; Kembali
          </button>
          <div style={s.detailTitleBox}>
            <h2 style={s.detailTitle}>{trip ? trip.trip_name : 'Trip Tidak Diketahui'}</h2>
            <p style={s.detailSub}>{pList.length} dari {allTripParticipants.length} Peserta</p>
          </div>
          <div style={s.toolbarRight}>
            <select
              value={detailStatusFilter}
              onChange={(e) => { setDetailStatusFilter(e.target.value); setCurrentPage(1); }}
              style={{ ...s.search, flex: '1 1 120px', maxWidth: 160, height: 36, fontSize: 12 }}
            >
              <option value="__all__">Semua Status</option>
              {availableStatuses.map(st => <option key={st} value={st}>{st}</option>)}
            </select>
            <input
              style={{ ...s.search, flex: '1 1 140px', maxWidth: 200, height: 36, fontSize: 12 }}
              value={query}
              onChange={e => onQueryChange(e.target.value)}
              placeholder="Cari nama, hp..."
              type="search"
            />
            <select
              value={sortField}
              onChange={(e) => {
                setSortField(e.target.value);
                setCurrentPage(1);
              }}
              style={{ ...s.search, flex: '1 1 120px', maxWidth: 160, height: 36, fontSize: 12 }}
            >
              <option value="">Urutkan (Default)</option>
              {detailColumns.map(col => (
                <option key={col.name} value={col.name}>{col.label}</option>
              ))}
            </select>
            {sortField && (
              <button
                type="button"
                onClick={() => setSortOrder(o => o === 'asc' ? 'desc' : 'asc')}
                style={{
                  background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: 8,
                  padding: '6px 10px', fontSize: 12, fontWeight: 700, color: '#1d4ed8', cursor: 'pointer',
                }}
              >
                {sortOrder === 'asc' ? '↑ A-Z' : '↓ Z-A'}
              </button>
            )}
            {selectedIds.size > 0 && (
              <button style={s.bulkDeleteBtn} onClick={handleBulkDelete} type="button">
                <Trash2 size={16} /> Hapus {selectedIds.size}
              </button>
            )}
            <button
              type="button"
              onClick={handleExportParticipantsExcel}
              style={{
                background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 9, color: '#15803d',
                fontSize: 12, fontWeight: 700, height: 36, padding: '0 12px', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 5,
              }}
              title="Export Peserta ke Excel (.csv)"
            >
              <Download size={14} /> Excel
            </button>
            <button
              type="button"
              onClick={handleExportParticipantsPdf}
              style={{
                background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: 9, color: '#1d4ed8',
                fontSize: 12, fontWeight: 700, height: 36, padding: '0 12px', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 5,
              }}
              title="Cetak / Simpan PDF Daftar Peserta"
            >
              <Printer size={14} /> PDF
            </button>
            <button style={s.addBtn} onClick={() => onOpenCreateModal(selectedTripId)} type="button">
              + Tambah Peserta
            </button>
          </div>
        </div>
        )}

        {isMobile ? (
          <div style={{ padding: 12, background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {pList.length === 0 ? (
              <div style={s.emptyState}>Belum ada peserta untuk trip ini.</div>
            ) : (
              paginatedPGroups.map((item) => {
                if (item.type === 'single') return renderPMobileCard(item.row);
                const isExpanded = expandedGroups.has(item.group_id);
                const sortedRows = [...item.rows].sort((a, b) => {
                  const aHas = (a.phone || a.email) ? 1 : 0;
                  const bHas = (b.phone || b.email) ? 1 : 0;
                  if (aHas !== bHas) return bHas - aHas;
                  return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
                });
                const mainRow = sortedRows[0];
                const children = sortedRows.slice(1);
                return (
                  <React.Fragment key={item.group_id}>
                    {renderPMobileCard(mainRow, false, {
                      isParent: children.length > 0,
                      isExpanded,
                      childCount: children.length,
                      toggleGroup: () => toggleGroup(item.group_id),
                    })}
                    {isExpanded && children.map(c => renderPMobileCard(c, true))}
                  </React.Fragment>
                );
              })
            )}
          </div>
        ) : (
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
                {detailColumns.map(col => (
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
                  <td colSpan={detailColumns.length + 2} style={s.emptyState}>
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
                          isParent: children.length > 0, 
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
        )}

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
      </>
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
  let filledTripsCount = 0;
  let pastTripsCount = 0;
  const nowDate = new Date();
  const todayStr = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}-${String(nowDate.getDate()).padStart(2, '0')}`;
  const isPastTrip = (t) => {
    if (!t) return false;
    if (t.status === 'Selesai') return true;
    const ref = t.end_date || t.start_date;
    return Boolean(ref && ref < todayStr);
  };

  groupEntries.forEach(([tripId, data]) => {
    // Sembunyikan trip yang pesertanya 0 JIKA user sedang melakukan pencarian query
    if (query && data.count === 0) return;
    
    // Jangan tampilkan 'unknown' trip jika count nya 0 (peserta tanpa trip)
    if (tripId === 'unknown' && data.count === 0) return;

    const pastFlag = isPastTrip(data.trip);
    if (pastFlag) pastTripsCount += 1;
    if (hidePastTrips && pastFlag) return;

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

    totalTripsCount += 1;
    if (data.count > 0) filledTripsCount += 1;

    if (onlyWithParticipants && !query && data.count === 0) return;

    if (!availableMonths[mKey]) availableMonths[mKey] = { label: mLabel, count: 0 };
    availableMonths[mKey].count += 1;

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

  const activeMobileFilterCount =
    (selectedMonth !== '__all__' ? 1 : 0) +
    (selectedTransport !== '__all__' ? 1 : 0) +
    (selectedDuration !== '__all__' ? 1 : 0);

  return (
    <section style={{ ...s.panel, maxHeight: isMobile ? 'none' : s.panel.maxHeight }}>
      {isMobile ? (
        <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--color-tailadmin-stroke)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ ...s.toolbarTitle, fontSize: 15 }}>Data Peserta</h2>
              <p style={{ ...s.toolbarSub, fontSize: 12 }}>{filteredParticipants.length} total peserta</p>
            </div>
            <button
              type="button"
              onClick={() => { setOnlyWithParticipants(v => !v); setSelectedMonth('__all__'); }}
              style={{
                height: 34,
                padding: '0 12px',
                borderRadius: 9,
                fontSize: 12,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                flexShrink: 0,
                border: `1.5px solid ${onlyWithParticipants ? '#059669' : '#e5e7eb'}`,
                background: onlyWithParticipants ? '#ecfdf5' : '#fff',
                color: onlyWithParticipants ? '#047857' : '#374151',
                cursor: 'pointer',
              }}
            >
              {onlyWithParticipants ? `Ada Peserta (${filledTripsCount})` : `Semua Trip (${totalTripsCount})`}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              style={{ ...s.search, flex: 1, minWidth: 0, maxWidth: 'none', height: 36 }}
              value={query}
              onChange={e => onQueryChange(e.target.value)}
              placeholder="Cari nama, hp..."
              type="search"
            />
            <button
              type="button"
              onClick={() => setMobileFilterOpen(v => !v)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                height: 36,
                padding: '0 12px',
                borderRadius: 9,
                fontSize: 12,
                fontWeight: 600,
                whiteSpace: 'nowrap',
                border: mobileFilterOpen || activeMobileFilterCount > 0 ? '1.5px solid #1e9dbf' : '1.5px solid #e5e7eb',
                background: mobileFilterOpen || activeMobileFilterCount > 0 ? '#e0f2fe' : '#f9fafb',
                color: mobileFilterOpen || activeMobileFilterCount > 0 ? '#0369a1' : '#374151',
                cursor: 'pointer',
              }}
            >
              <SlidersHorizontal size={14} />
              <span>Filter</span>
              {activeMobileFilterCount > 0 && (
                <span style={{
                  background: '#0284c7', color: '#fff', borderRadius: 999,
                  fontSize: 10, fontWeight: 700, padding: '1px 6px', lineHeight: 1.3,
                }}>
                  {activeMobileFilterCount}
                </span>
              )}
            </button>
          </div>

          {mobileFilterOpen && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
              paddingTop: 8,
              borderTop: '1px solid #f1f5f9',
            }}>
              <select
                style={{ ...s.search, gridColumn: 'span 2', maxWidth: 'none', height: 36, fontSize: 12, background: '#fff' }}
                value={selectedMonth}
                onChange={e => setSelectedMonth(e.target.value)}
              >
                <option value="__all__">Semua Bulan</option>
                {Object.entries(availableMonths).sort(([a],[b]) => b.localeCompare(a)).map(([mKey, mData]) => (
                  <option key={mKey} value={mKey}>{mData.label} ({mData.count})</option>
                ))}
              </select>
              <select
                style={{ ...s.search, maxWidth: 'none', height: 36, fontSize: 12, background: '#fff' }}
                value={selectedTransport}
                onChange={e => setSelectedTransport(e.target.value)}
              >
                <option value="__all__">Semua Transport</option>
                {Array.from(availableTransports).filter(Boolean).map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <select
                style={{ ...s.search, maxWidth: 'none', height: 36, fontSize: 12, background: '#fff' }}
                value={selectedDuration}
                onChange={e => setSelectedDuration(e.target.value)}
              >
                <option value="__all__">Semua Durasi</option>
                {Array.from(availableDurations).filter(Boolean).map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              {activeMobileFilterCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMonth('__all__');
                    setSelectedTransport('__all__');
                    setSelectedDuration('__all__');
                  }}
                  style={{
                    gridColumn: 'span 2',
                    padding: '7px 10px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    background: '#fee2e2',
                    color: '#b91c1c',
                    border: '1px solid #fecaca',
                  }}
                >
                  Reset Filter
                </button>
              )}
              {pastTripsCount > 0 && (
                <button
                  type="button"
                  onClick={() => setHidePastTrips(v => !v)}
                  style={{
                    gridColumn: 'span 2',
                    padding: '7px 10px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    border: hidePastTrips ? '1px solid #cbd5e1' : '1px solid #16a34a',
                    background: hidePastTrips ? '#fff' : '#f0fdf4',
                    color: hidePastTrips ? '#475569' : '#15803d',
                  }}
                >
                  {hidePastTrips ? <Eye size={13} /> : <EyeOff size={13} />}
                  {hidePastTrips ? `Tampilkan Trip Lewat (${pastTripsCount})` : `Sembunyikan Trip Lewat (${pastTripsCount})`}
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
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
          <button
            type="button"
            onClick={() => { setOnlyWithParticipants(v => !v); setSelectedMonth('__all__'); }}
            style={{
              height: 38,
              padding: '0 14px',
              borderRadius: 9,
              fontSize: 12,
              fontWeight: 700,
              whiteSpace: 'nowrap',
              border: `1.5px solid ${onlyWithParticipants ? '#059669' : '#e5e7eb'}`,
              background: onlyWithParticipants ? '#ecfdf5' : '#fff',
              color: onlyWithParticipants ? '#047857' : '#374151',
              cursor: 'pointer',
            }}
          >
            {onlyWithParticipants ? `Ada Peserta (${filledTripsCount})` : `Semua Trip (${totalTripsCount})`}
          </button>
          {pastTripsCount > 0 && (
            <button
              type="button"
              onClick={() => setHidePastTrips(v => !v)}
              style={{
                height: 38,
                padding: '0 12px',
                borderRadius: 9,
                fontSize: 12,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                border: hidePastTrips ? '1.5px solid #cbd5e1' : '1.5px solid #16a34a',
                background: hidePastTrips ? '#fff' : '#f0fdf4',
                color: hidePastTrips ? '#475569' : '#15803d',
                cursor: 'pointer',
              }}
            >
              {hidePastTrips ? <Eye size={13} /> : <EyeOff size={13} />}
              {hidePastTrips ? `Trip Lewat (${pastTripsCount})` : `Sembunyikan Lewat (${pastTripsCount})`}
            </button>
          )}
          <select
            style={{ ...s.search, flex: '1 1 140px', maxWidth: 190, cursor: 'pointer' }}
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
          >
            <option value="__all__">Semua Bulan</option>
            {Object.entries(availableMonths).sort(([a],[b]) => b.localeCompare(a)).map(([mKey, mData]) => (
              <option key={mKey} value={mKey}>{mData.label} ({mData.count})</option>
            ))}
          </select>
          <select 
            style={{...s.search, flex: '1 1 130px', maxWidth: 170, cursor: 'pointer'}} 
            value={selectedTransport} 
            onChange={e => setSelectedTransport(e.target.value)}
          >
            <option value="__all__">Semua Transport</option>
            {Array.from(availableTransports).filter(Boolean).map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select 
            style={{...s.search, flex: '1 1 120px', maxWidth: 150, cursor: 'pointer'}} 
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
      )}

      {activeCategories.length === 0 ? (
        <div style={s.emptyState}>
          Tidak ada peserta atau trip ditemukan.
        </div>
      ) : (
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 24, overflowY: 'auto' }}>
          {activeCategories.map(categoryName => (
            <div key={categoryName}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {categoryName} ({typeGroups[categoryName].length})
                </h3>
                <div style={{ height: 1, flex: 1, background: '#e5e7eb' }}></div>
              </div>
              <div style={{ ...s.cardsGrid, padding: 0 }}>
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
