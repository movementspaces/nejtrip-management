import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, Trash2, Edit2, MessageCircle } from 'lucide-react';

const BLUE = '#1e9dbf';

const s = {
  wrapper: { display: 'flex', flexDirection: 'column', gap: 20 },
  topbar: {
    alignItems: 'flex-end', background: '#fff', border: '1.5px solid #e2eaed',
    borderRadius: 18, boxShadow: '0 1px 4px rgba(0,0,0,.04)',
    display: 'grid', gap: 12, gridTemplateColumns: '1fr auto',
    padding: '20px 24px'
  },
  topTitle: { fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 5px' },
  topSub: { color: '#6b7280', fontSize: 13, margin: 0 },
  searchInput: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 9,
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
    background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: 16,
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
  query = '',
  onQueryChange = () => {},
  onOpenCreateModal = () => {},
  onEdit = () => {},
  onDelete = () => {},
  onFollowUp = () => {},
  message = ''
}) {
  const [expandedTrips, setExpandedTrips] = useState({});
  const [expandedDays, setExpandedDays] = useState({});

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

  const filteredTrips = useMemo(() => {
    return Object.keys(groupedByTrip)
      .map(tripId => trips.find(t => t.id === tripId))
      .filter(trip => {
        if (!trip) return false;
        const needle = (query || '').toLowerCase();
        return !needle || trip.trip_code.toLowerCase().includes(needle) || trip.trip_name.toLowerCase().includes(needle);
      });
  }, [groupedByTrip, trips, query]);

  const toggleTrip = (tripId) => {
    setExpandedTrips(prev => ({ ...prev, [tripId]: !prev[tripId] }));
  };

  const toggleDay = (key) => {
    setExpandedDays(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div style={s.wrapper}>
      {/* Topbar */}
      <div style={s.topbar}>
        <div>
          <h2 style={s.topTitle}>Itinerary</h2>
          <p style={s.topSub}>Kelola rencana aktivitas per hari perjalanan.</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
          <input
            type="text"
            placeholder="Cari trip…"
            value={query}
            onChange={e => onQueryChange(e.target.value)}
            style={s.searchInput}
            onFocus={e => e.target.style.borderColor = BLUE}
            onBlur={e => e.target.style.borderColor = '#e5e7eb'}
          />
          <button style={s.addBtn} onClick={onOpenCreateModal} type="button">
            + Tambah Itinerary
          </button>
        </div>
      </div>

      {message && <p style={s.message}>{message}</p>}

      {/* Trip Cards */}
      {filteredTrips.length === 0 ? (
        <div style={s.noData}>Tidak ada itinerary</div>
      ) : (
        filteredTrips.map(trip => {
          const itinerariesForTrip = groupedByTrip[trip.id] || [];
          const isExpanded = expandedTrips[trip.id];

          const groupedByDay = {};
          itinerariesForTrip.forEach(item => {
            const day = item.day_number || 1;
            if (!groupedByDay[day]) groupedByDay[day] = [];
            groupedByDay[day].push(item);
          });

          return (
            <div key={trip.id} style={s.tripCard}>
              <div
                style={s.tripHeader}
                onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
                onMouseLeave={e => e.currentTarget.style.background = '#f9fafb'}
              >
                <div style={s.tripInfo} onClick={() => toggleTrip(trip.id)}>
                  <div style={s.tripTitle}>{trip.trip_code} - {trip.trip_name}</div>
                  <div style={s.tripMeta}>
                    {Object.keys(groupedByDay).length} hari · {itinerariesForTrip.length} kegiatan
                  </div>
                </div>
                <div style={s.tripActions}>
                  <button
                    style={s.actionButton}
                    onClick={e => {
                      e.stopPropagation();
                      onEdit(trip);
                    }}
                    type="button"
                    title="Edit itinerary"
                  >
                    <Edit2 size={12} />
                    Edit
                  </button>
                  <button
                    style={{ ...s.actionButton, background: '#10b981' }}
                    onClick={e => {
                      e.stopPropagation();
                      onFollowUp(trip);
                    }}
                    type="button"
                    title="Send WA"
                  >
                    <MessageCircle size={12} />
                    WA
                  </button>
                  <button
                    style={{ background: 'transparent', border: 0, color: '#6b7280', cursor: 'pointer', padding: 0, display: 'flex' }}
                    onClick={() => toggleTrip(trip.id)}
                    type="button"
                  >
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div style={s.daysContainer}>
                  {Object.keys(groupedByDay)
                    .sort((a, b) => Number(a) - Number(b))
                    .map(dayNum => {
                      const dayKey = `${trip.id}-day${dayNum}`;
                      const dayExpanded = expandedDays[dayKey];
                      const activitiesForDay = groupedByDay[dayNum];

                      return (
                        <div key={dayKey} style={s.daySection}>
                          <div
                            style={s.dayHeader}
                            onClick={() => toggleDay(dayKey)}
                            onMouseEnter={e => e.currentTarget.style.background = '#d1d5db'}
                            onMouseLeave={e => e.currentTarget.style.background = '#e5e7eb'}
                          >
                            <span style={s.dayTitle}>Hari {dayNum} · {activitiesForDay.length} kegiatan</span>
                            {dayExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>

                          {dayExpanded && (
                            <div style={s.activitiesList}>
                              {activitiesForDay.map(activity => (
                                <div key={activity.id} style={s.activityItem}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div style={{ flex: 1 }}>
                                      {activity.activity_time && (
                                        <div style={s.activityTime}>{activity.activity_time}</div>
                                      )}
                                      <div style={s.activityTitle}>{activity.activity_title}</div>
                                    </div>
                                    <div style={s.actions}>
                                      <button
                                        style={s.actionBtn(false)}
                                        onClick={() => onDelete(activity)}
                                        type="button"
                                        title="Hapus"
                                      >
                                        <Trash2 size={14} style={{ marginRight: 3 }} />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
