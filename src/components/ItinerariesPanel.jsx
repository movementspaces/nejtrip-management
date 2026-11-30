import React, { useState, useMemo, useEffect } from 'react';
import { Trash2, Edit2, MessageCircle, Calendar, Ship, Plane, Compass, Clock, Plus, SlidersHorizontal, FileText, Eye, X, EyeOff } from 'lucide-react';
import { RundownExportModal } from './RundownExportModal.jsx';

const BLUE = '#1e9dbf';
const MONTH_NAMES = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

const getTransportCardTheme = (type) => {
  const t = (type || '').toLowerCase();
  if (t.includes('pelni')) return { bg: '#ecfdf5', border: '#a7f3d0', accent: '#059669', badgeBg: '#d1fae5', badgeText: '#065f46' };
  if (t.includes('fastboat')) return { bg: '#f0f9ff', border: '#bae6fd', accent: '#0284c7', badgeBg: '#e0f2fe', badgeText: '#075985' };
  if (t.includes('pesawat')) return { bg: '#fffbeb', border: '#fde68a', accent: '#d97706', badgeBg: '#fef3c7', badgeText: '#92400e' };
  return { bg: '#f8fafc', border: '#e2e8f0', accent: '#1e9dbf', badgeBg: '#e0f2fe', badgeText: '#0369a1' };
};

const s = {
  wrapper: { display: 'flex', flexDirection: 'column', gap: 20 },
  topbar: {
    alignItems: 'center', background: '#fff', border: '1.5px solid #e2eaed',
    borderRadius: 18, boxShadow: '0 1px 4px rgba(0,0,0,.04)',
    display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12,
    padding: '16px 18px'
  },
  topTitle: { fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 5px' },
  topSub: { color: '#6b7280', fontSize: 13, margin: 0 },
  searchInput: {
    background: '#f9fafb', border: '1px solid var(--color-tailadmin-stroke)', borderRadius: 9,
    color: '#111827', height: 40, padding: '0 12px',
    fontSize: 13, outline: 'none', transition: 'border-color .15s',
  },
  addBtn: {
    background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0,
    borderRadius: 9, boxShadow: `0 2px 8px rgba(30,157,191,.3)`,
    color: '#fff', fontWeight: 700, minHeight: 40, padding: '0 18px',
    fontSize: 13, cursor: 'pointer'
  },

  tripCard: {
    background: '#fff', border: '1px solid var(--color-tailadmin-stroke)', borderRadius: '12px',
    overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,.04)'
  },
  tripHeader: {
    background: '#f9fafb', borderBottom: '1.5px solid #e5e7eb',
    cursor: 'pointer', display: 'grid', gridTemplateColumns: '1fr auto', gap: 12,
    alignItems: 'center', padding: '14px 16px', transition: 'background .15s'
  },
  tripInfo: { display: 'flex', flexDirection: 'column', gap: 2 },
  tripTitle: { fontSize: 14, fontWeight: 700, color: '#111827' },
  tripMeta: { color: '#6b7280', fontSize: 12 },
  tripActions: { display: 'flex', gap: 6, alignItems: 'center' },
  actionButton: {
    background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0, borderRadius: 6,
    color: '#fff', cursor: 'pointer', fontSize: 11, fontWeight: 700, padding: '6px 10px',
    display: 'flex', alignItems: 'center', gap: 4, transition: 'opacity .15s'
  },
  expandIcon: { color: '#6b7280', flexShrink: 0 },

  daysContainer: { padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 },
  daySection: {
    background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: 12,
    overflow: 'hidden'
  },
  dayHeader: {
    background: '#e5e7eb', cursor: 'pointer', display: 'flex',
    justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 14px', transition: 'background .15s'
  },
  dayTitle: { fontSize: 13, fontWeight: 700, color: '#111827' },
  activitiesList: { display: 'flex', flexDirection: 'column' },
  activityItem: {
    borderTop: '1px solid #d1d5db', display: 'flex', flexDirection: 'column',
    gap: 6, padding: '12px 14px', background: '#fff'
  },
  activityTime: { fontSize: 11, fontWeight: 700, color: BLUE },
  activityTitle: { fontSize: 13, fontWeight: 600, color: '#111827' },
  activityNotes: { fontSize: 12, color: '#6b7280', lineHeight: 1.5 },
  actions: { display: 'flex', gap: 8 },
  actionBtn: (danger = false) => ({
    background: 'transparent', border: 0, color: danger ? '#dc2626' : '#6b7280',
    cursor: 'pointer', padding: 0, fontSize: 13, fontWeight: 600, textDecoration: 'underline'
  }),

  noData: { textAlign: 'center', color: '#9ca3af', fontSize: 13, padding: '40px 20px' },
  message: {
    background: '#e8f7fb', border: '1px solid #9ddaeb', borderRadius: 9,
    color: '#0f7a96', fontSize: 13, padding: '12px 16px', marginBottom: 16
  },
};

export function ItinerariesPanel({
  itineraries = [],
  trips = [],
  participants = [],
  employees = [],
  query = '',
  onQueryChange = () => {},
  onOpenCreateModal = () => {},
  onCreateForTrip = () => {},
  onEdit = () => {},
  onDelete = () => {},
  onFollowUp = () => {},
  message = ''
}) {
  const [previewTrip, setPreviewTrip] = useState(null);
  const [rundownTrip, setRundownTrip] = useState(null);
  const [statusFilter, setStatusFilter] = useState('__all__'); // '__all__' | 'has' | 'missing'
  const [selectedMonth, setSelectedMonth] = useState('__all__');
  const [selectedTransport, setSelectedTransport] = useState('__all__');
  const [selectedDuration, setSelectedDuration] = useState('__all__');
  const [hidePastTrips, setHidePastTrips] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const groupedByTrip = useMemo(() => {
    const grouped = {};
    (itineraries || []).forEach(item => {
      if (!grouped[item.trip_id]) grouped[item.trip_id] = [];
      grouped[item.trip_id].push(item);
    });

    Object.keys(grouped).forEach(tripId => {
      grouped[tripId].sort((a, b) => (a.day_number || 0) - (b.day_number || 0));
    });

    return grouped;
  }, [itineraries]);

  const { hasCount, missingCount, pastCount, availableMonths, availableTransports, availableDurations, filteredTrips } = useMemo(() => {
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
    const durationsSet = new Set();
    const needle = (query || '').toLowerCase();

    const list = (trips || [])
      .filter(trip => {
        if (!trip) return false;
        const pastFlag = isPastTrip(trip);
        if (pastFlag) past += 1;
        if (hidePastTrips && pastFlag) return false;
        if (trip.trip_type && trip.trip_type !== 'Open Trip' && trip.trip_type !== 'Private Trip') {
          transportsSet.add(trip.trip_type);
        }
        if (trip.duration) durationsSet.add(trip.duration);

        const sd = trip.start_date ? new Date(trip.start_date + 'T00:00:00') : null;
        const mKey = sd ? `${sd.getFullYear()}-${String(sd.getMonth() + 1).padStart(2, '0')}` : 'unknown';
        const mLabel = sd ? `${MONTH_NAMES[sd.getMonth()]} ${sd.getFullYear()}` : 'Belum Ditentukan';
        if (!monthsMap[mKey]) monthsMap[mKey] = { label: mLabel, count: 0 };
        monthsMap[mKey].count += 1;

        const matchQuery =
          !needle ||
          (trip.trip_code || '').toLowerCase().includes(needle) ||
          (trip.trip_name || '').toLowerCase().includes(needle) ||
          (trip.trip_type || '').toLowerCase().includes(needle);
        if (!matchQuery) return false;

        if (selectedTransport !== '__all__' && trip.trip_type !== selectedTransport) return false;
        if (selectedDuration !== '__all__' && trip.duration !== selectedDuration) return false;
        if (selectedMonth !== '__all__' && mKey !== selectedMonth) return false;

        const count = (groupedByTrip[trip.id] || []).length;
        if (count > 0) has += 1;
        else missing += 1;

        if (statusFilter === 'has' && count === 0) return false;
        if (statusFilter === 'missing' && count > 0) return false;
        return true;
      })
      .sort((a, b) => {
        const aHas = (groupedByTrip[a.id] || []).length > 0 ? 0 : 1;
        const bHas = (groupedByTrip[b.id] || []).length > 0 ? 0 : 1;
        if (aHas !== bHas) return aHas - bHas;
        return (b.start_date || '').localeCompare(a.start_date || '');
      });

    return {
      hasCount: has,
      missingCount: missing,
      pastCount: past,
      availableMonths: monthsMap,
      availableTransports: Array.from(transportsSet).sort(),
      availableDurations: Array.from(durationsSet).sort(),
      filteredTrips: list,
    };
  }, [groupedByTrip, trips, query, statusFilter, selectedMonth, selectedTransport, selectedDuration, hidePastTrips]);

  const toggleTrip = (tripId) => {
    setExpandedTrips(prev => ({ ...prev, [tripId]: !prev[tripId] }));
  };

  const activeMobileFilterCount =
    (selectedMonth !== '__all__' ? 1 : 0) +
    (selectedTransport !== '__all__' ? 1 : 0) +
    (selectedDuration !== '__all__' ? 1 : 0);

  const selectStyle = {
    background: '#f9fafb',
    border: '1px solid var(--color-tailadmin-stroke)',
    borderRadius: 9,
    color: '#111827',
    height: 38,
    padding: '0 12px',
    fontSize: 13,
    outline: 'none',
    fontFamily: 'inherit',
    cursor: 'pointer',
  };

  if (rundownTrip) {
    return (
      <RundownExportModal
        isOpen
        trip={rundownTrip}
        itineraries={groupedByTrip[rundownTrip.id] || []}
        participants={participants}
        employees={employees}
        onClose={() => setRundownTrip(null)}
      />
    );
  }

  return (
    <div style={s.wrapper}>
      {/* Topbar (matching Reservasi) */}
      <div style={{
        background: '#fff',
        border: '1px solid var(--color-tailadmin-stroke)',
        borderRadius: 12,
        padding: isMobile ? '12px 14px' : '16px 20px',
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        alignItems: isMobile ? 'stretch' : 'center',
        justifyContent: 'space-between',
        gap: 12,
        flexWrap: 'wrap',
      }}>
        {isMobile ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ minWidth: 0 }}>
                <h2 style={{ ...s.topTitle, margin: 0 }}>Itinerary</h2>
                <p style={{ ...s.topSub, fontSize: 12 }}>{hasCount} terisi · {missingCount} belum ada</p>
              </div>
              <button
                type="button"
                onClick={() => setStatusFilter(prev => prev === '__all__' ? 'has' : prev === 'has' ? 'missing' : '__all__')}
                style={{
                  height: 34,
                  padding: '0 12px',
                  borderRadius: 9,
                  fontSize: 12,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  border: statusFilter !== '__all__' ? '1.5px solid #059669' : '1.5px solid #e5e7eb',
                  background: statusFilter !== '__all__' ? '#ecfdf5' : '#fff',
                  color: statusFilter !== '__all__' ? '#047857' : '#374151',
                  cursor: 'pointer',
                }}
              >
                {statusFilter === 'has' ? `Sudah Ada (${hasCount})` : statusFilter === 'missing' ? `Belum Ada (${missingCount})` : `Semua (${hasCount + missingCount})`}
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="search"
                placeholder="Cari trip..."
                value={query}
                onChange={e => onQueryChange(e.target.value)}
                style={{ ...selectStyle, flex: 1, minWidth: 0, height: 36, cursor: 'text' }}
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
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, paddingTop: 8, borderTop: '1px solid #f1f5f9' }}>
                <select
                  style={{ ...selectStyle, gridColumn: 'span 2', height: 36, fontSize: 12, background: '#fff' }}
                  value={selectedMonth}
                  onChange={e => setSelectedMonth(e.target.value)}
                >
                  <option value="__all__">Semua Bulan</option>
                  {Object.entries(availableMonths).sort(([a], [b]) => b.localeCompare(a)).map(([mKey, mData]) => (
                    <option key={mKey} value={mKey}>{mData.label} ({mData.count})</option>
                  ))}
                </select>
                <select
                  style={{ ...selectStyle, height: 36, fontSize: 12, background: '#fff' }}
                  value={selectedTransport}
                  onChange={e => setSelectedTransport(e.target.value)}
                >
                  <option value="__all__">Semua Transport</option>
                  {availableTransports.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <select
                  style={{ ...selectStyle, height: 36, fontSize: 12, background: '#fff' }}
                  value={selectedDuration}
                  onChange={e => setSelectedDuration(e.target.value)}
                >
                  <option value="__all__">Semua Durasi</option>
                  {availableDurations.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                {pastCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setHidePastTrips(v => !v)}
                    style={{
                      gridColumn: 'span 2', height: 36, padding: '0 10px', borderRadius: 8, fontSize: 12, fontWeight: 700,
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                      border: hidePastTrips ? '1px solid #cbd5e1' : '1px solid #16a34a',
                      background: hidePastTrips ? '#fff' : '#f0fdf4',
                      color: hidePastTrips ? '#475569' : '#15803d',
                    }}
                  >
                    {hidePastTrips ? <Eye size={13} /> : <EyeOff size={13} />}
                    {hidePastTrips ? `Tampilkan Trip Lewat (${pastCount})` : `Sembunyikan Trip Lewat (${pastCount})`}
                  </button>
                )}
                {activeMobileFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMonth('__all__');
                      setSelectedTransport('__all__');
                      setSelectedDuration('__all__');
                    }}
                    style={{
                      gridColumn: 'span 2', padding: '7px 10px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                      background: '#fee2e2', color: '#b91c1c', border: '1px solid #fecaca',
                    }}
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            <div>
              <h2 style={{ ...s.topTitle, margin: '0 0 2px' }}>Itinerary</h2>
              <p style={s.topSub}>{hasCount} terisi · {missingCount} belum ada</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', flex: '1 1 auto', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setStatusFilter(prev => prev === '__all__' ? 'has' : prev === 'has' ? 'missing' : '__all__')}
                style={{
                  height: 38,
                  padding: '0 14px',
                  borderRadius: 9,
                  fontSize: 12,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  border: statusFilter !== '__all__' ? '1.5px solid #059669' : '1.5px solid #e5e7eb',
                  background: statusFilter !== '__all__' ? '#ecfdf5' : '#fff',
                  color: statusFilter !== '__all__' ? '#047857' : '#374151',
                  cursor: 'pointer',
                }}
                title="Klik untuk ganti filter status itinerary"
              >
                {statusFilter === 'has' ? `Sudah Ada (${hasCount})` : statusFilter === 'missing' ? `Belum Ada (${missingCount})` : `Semua Trip (${hasCount + missingCount})`}
              </button>
              {pastCount > 0 && (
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
                  {hidePastTrips ? `Trip Lewat (${pastCount})` : `Sembunyikan Lewat (${pastCount})`}
                </button>
              )}
              <select
                style={{ ...selectStyle, maxWidth: 180 }}
                value={selectedMonth}
                onChange={e => setSelectedMonth(e.target.value)}
              >
                <option value="__all__">Semua Bulan</option>
                {Object.entries(availableMonths).sort(([a], [b]) => b.localeCompare(a)).map(([mKey, mData]) => (
                  <option key={mKey} value={mKey}>{mData.label} ({mData.count})</option>
                ))}
              </select>
              <select
                style={{ ...selectStyle, maxWidth: 160 }}
                value={selectedTransport}
                onChange={e => setSelectedTransport(e.target.value)}
              >
                <option value="__all__">Semua Transport</option>
                {availableTransports.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <select
                style={{ ...selectStyle, maxWidth: 140 }}
                value={selectedDuration}
                onChange={e => setSelectedDuration(e.target.value)}
              >
                <option value="__all__">Semua Durasi</option>
                {availableDurations.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <input
                type="search"
                placeholder="Cari trip..."
                value={query}
                onChange={e => onQueryChange(e.target.value)}
                style={{ ...selectStyle, width: 190, cursor: 'text' }}
              />
            </div>
          </>
        )}
      </div>

      {message && <p style={s.message}>{message}</p>}

      {/* Trip Cards Grid (matching Reservasi cards) */}
      {filteredTrips.length === 0 ? (
        <div style={s.noData}>Tidak ada trip ditemukan.</div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
          gap: 14,
        }}>
        {filteredTrips.map(trip => {
          const itinerariesForTrip = groupedByTrip[trip.id] || [];
          const hasItinerary = itinerariesForTrip.length > 0;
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
              style={{
                background: theme.bg,
                border: `1.5px solid ${theme.border}`,
                borderRadius: 12,
                padding: '14px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
              }}
            >
              {/* Title & Status Badge */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#111827', lineHeight: 1.35, minWidth: 0 }}>
                  {trip.trip_name || 'Unnamed Trip'}
                </div>
                <span style={{
                  flexShrink: 0,
                  background: hasItinerary ? '#dcfce7' : 'rgba(255,255,255,0.85)',
                  color: hasItinerary ? '#166534' : '#6b7280',
                  border: `1px solid ${hasItinerary ? '#86efac' : '#e5e7eb'}`,
                  padding: '2px 8px',
                  borderRadius: 999,
                  fontSize: 10,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}>
                  {hasItinerary ? 'Sudah Ada' : 'Belum Ada'}
                </span>
              </div>

              {/* Transport + Duration + Code */}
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
                {trip.duration && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    background: '#fff', color: '#374151', border: '1px solid #d1d5db',
                    padding: '3px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700,
                  }}>
                    <Clock size={11} />
                    <span>{trip.duration}</span>
                  </span>
                )}
                {trip.trip_code && (
                  <span style={{ color: '#6b7280', fontSize: 11, fontWeight: 500 }}>{trip.trip_code}</span>
                )}
              </div>

              {/* Date */}
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={13} style={{ color: theme.accent, flexShrink: 0 }} />
                <span>{rangeStr}</span>
              </div>

              {/* Actions Footer */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5, marginTop: 'auto', paddingTop: 8, borderTop: `1px dashed ${theme.border}` }}>
                {hasItinerary ? (
                  <>
                    <button
                      style={{ ...s.actionButton, padding: '6px 9px', fontSize: 11.5 }}
                      onClick={() => onEdit(trip)}
                      type="button"
                      title="Edit & atur urutan itinerary"
                    >
                      <Edit2 size={12} />
                      Edit
                    </button>
                    <button
                      style={{ ...s.actionButton, background: '#0f172a', padding: '6px 9px', fontSize: 11.5 }}
                      onClick={() => setRundownTrip(trip)}
                      type="button"
                      title="Export Rundown & Laporan Tour Leader (PDF)"
                    >
                      <FileText size={12} />
                      Rundown TL
                    </button>
                    <button
                      style={{ ...s.actionButton, background: '#10b981', padding: '6px 9px', fontSize: 11.5 }}
                      onClick={() => onFollowUp(trip)}
                      type="button"
                      title="Kirim ke WhatsApp"
                    >
                      <MessageCircle size={12} />
                      WA
                    </button>
                    <button
                      style={{
                        background: '#fff', border: '1px solid #cbd5e1', borderRadius: 7,
                        color: '#334155', cursor: 'pointer', padding: '6px 8px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                      }}
                      onClick={() => setPreviewTrip(trip)}
                      type="button"
                      title="Preview Itinerary"
                      aria-label="Preview Itinerary"
                    >
                      <Eye size={14} />
                    </button>
                  </>
                ) : (
                  <button
                    style={{ ...s.actionButton, background: '#f5921e', padding: '7px 12px', fontSize: 12, width: '100%', justifyContent: 'center' }}
                    onClick={() => onCreateForTrip(trip)}
                    type="button"
                  >
                    <Plus size={14} /> Buat Itinerary
                  </button>
                )}
              </div>
            </div>
          );
        })}
        </div>
      )}

      {previewTrip && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(3px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14, zIndex: 990,
          }}
          onClick={() => setPreviewTrip(null)}
        >
          <div
            style={{
              background: '#fff', borderRadius: 16, maxWidth: 560, width: '100%', maxHeight: '86dvh',
              display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{previewTrip.trip_name}</h3>
                <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>Preview Itinerary</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTrip(null)}
                style={{ background: '#f1f5f9', border: 0, borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(groupedByTrip[previewTrip.id] || []).map(item => (
                <div key={item.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.6, whiteSpace: 'pre-wrap', flex: 1 }}>
                    {item.notes}
                  </div>
                  <button
                    style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 7, color: '#dc2626', cursor: 'pointer', padding: 6, display: 'flex', flexShrink: 0 }}
                    onClick={() => {
                      setPreviewTrip(null);
                      onDelete(item);
                    }}
                    type="button"
                    title="Hapus Itinerary"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, padding: '12px 18px', borderTop: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <button
                type="button"
                onClick={() => { const t = previewTrip; setPreviewTrip(null); onEdit(t); }}
                style={{ ...s.actionButton, padding: '7px 12px', fontSize: 12 }}
              >
                <Edit2 size={13} /> Edit
              </button>
              <button
                type="button"
                onClick={() => { const t = previewTrip; setPreviewTrip(null); setRundownTrip(t); }}
                style={{ ...s.actionButton, background: '#0f172a', padding: '7px 12px', fontSize: 12 }}
              >
                <FileText size={13} /> Rundown TL
              </button>
              <button
                type="button"
                onClick={() => { const t = previewTrip; setPreviewTrip(null); onFollowUp(t); }}
                style={{ ...s.actionButton, background: '#10b981', padding: '7px 12px', fontSize: 12 }}
              >
                <MessageCircle size={13} /> WA
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
