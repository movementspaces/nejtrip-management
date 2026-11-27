import React, { useState } from 'react';
import { X, Search } from 'lucide-react';

const BLUE = '#1e9dbf';

const s = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, padding: 12
  },
  modal: {
    background: '#fff', borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
    padding: '20px', maxWidth: 520, width: '100%', maxHeight: '88dvh', display: 'flex', flexDirection: 'column'
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexShrink: 0 },
  title: { fontSize: 17, fontWeight: 700, color: '#111827', margin: 0 },
  closeBtn: { background: '#f3f4f6', border: 0, borderRadius: 8, color: '#6b7280', cursor: 'pointer', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  tabGroup: { display: 'flex', gap: 8, marginBottom: 12, overflowX: 'auto', flexShrink: 0, paddingBottom: 2 },
  tab: (active) => ({
    background: active ? BLUE : '#f3f4f6',
    border: 0, borderRadius: 999, color: active ? '#fff' : '#374151', fontWeight: 700,
    padding: '7px 14px', fontSize: 12, cursor: 'pointer', transition: 'background .15s', whiteSpace: 'nowrap', flexShrink: 0
  }),
  formGroup: { display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 },
  label: { color: '#6b7280', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em' },
  select: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 8,
    color: '#111827', minHeight: 38, padding: '0 12px', fontSize: 13,
    outline: 'none', transition: 'border-color .15s', fontFamily: 'inherit', width: '100%'
  },
  optionsList: { display: 'grid', gap: 10, marginBottom: 20, maxHeight: 300, overflowY: 'auto' },
  option: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 10,
    padding: '12px', cursor: 'pointer', transition: 'all .15s'
  },
  optionHover: { background: '#e8f7fb', borderColor: BLUE },
  optionCode: { fontSize: 12, fontWeight: 700, color: BLUE },
  optionName: { fontSize: 13, color: '#111827', marginTop: 2 },
  optionSub: { fontSize: 11, color: '#9ca3af', marginTop: 4 },
  buttonGroup: { display: 'flex', gap: 12, justifyContent: 'flex-end' },
  btn: (variant) => ({
    background: variant === 'primary' ? BLUE : '#e5e7eb',
    border: 0, borderRadius: 8, color: variant === 'primary' ? '#fff' : '#111827',
    fontWeight: 600, padding: '11px 20px', fontSize: 13, cursor: 'pointer',
    transition: 'opacity .15s'
  }),
};

export function TripSelectionModal({ isOpen, trips = [], disabledTripIds = [], onSelect, onClose }) {
  const [selectedType, setSelectedType] = useState('__all__');
  const [selectedTrip, setSelectedTrip] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Group trips by trip_type
  const groupedByType = {};
  trips.forEach(trip => {
    const type = trip.trip_type || 'Lainnya';
    if (!groupedByType[type]) groupedByType[type] = [];
    groupedByType[type].push(trip);
  });

  const tripTypes = Object.keys(groupedByType).sort();
  const baseTrips = selectedType === '__all__' ? trips : (groupedByType[selectedType] || []);
  const q = searchQuery.trim().toLowerCase();
  const currentTrips = baseTrips
    .filter(t => !q || (t.trip_name || '').toLowerCase().includes(q) || (t.trip_code || '').toLowerCase().includes(q) || (t.duration || '').toLowerCase().includes(q))
    .sort((a, b) => {
      const aDis = disabledTripIds.includes(a.id) ? 1 : 0;
      const bDis = disabledTripIds.includes(b.id) ? 1 : 0;
      return aDis - bDis;
    });

  const handleSelect = () => {
    if (selectedTrip) {
      onSelect('trip', selectedTrip);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={s.header}>
          <h2 style={s.title}>Pilih Trip</h2>
          <button style={s.closeBtn} onClick={onClose} type="button">
            <X size={20} />
          </button>
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', marginBottom: 12, flexShrink: 0 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none' }} />
          <input
            type="search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Cari nama trip, kode, durasi..."
            style={{ ...s.select, paddingLeft: 36, background: '#f9fafb' }}
          />
        </div>

        {/* Type Tabs */}
        <div className="scrollbar-none" style={s.tabGroup}>
          <button
            style={s.tab(selectedType === '__all__')}
            onClick={() => { setSelectedType('__all__'); setSelectedTrip(''); }}
            type="button"
          >
            Semua
          </button>
          {tripTypes.map(type => (
            <button
              key={type}
              style={s.tab(selectedType === type)}
              onClick={() => {
                setSelectedType(type);
                setSelectedTrip('');
              }}
              type="button"
            >
              {type}
            </button>
          ))}
        </div>

        {/* Options List */}
        <div style={{ ...s.optionsList, flex: 1, minHeight: 0, maxHeight: 'none' }}>
          {currentTrips.map(trip => {
            const isDisabled = disabledTripIds.includes(trip.id);
            return (
              <div
                key={trip.id}
                style={{
                  ...s.option,
                  ...(selectedTrip === trip.id ? s.optionHover : {}),
                  cursor: isDisabled ? 'not-allowed' : 'pointer',
                  opacity: isDisabled ? 0.5 : 1,
                }}
                onClick={() => !isDisabled && setSelectedTrip(trip.id)}
                onMouseEnter={e => !isDisabled && Object.assign(e.currentTarget.style, s.optionHover)}
                onMouseLeave={e => {
                  if (selectedTrip !== trip.id && !isDisabled) {
                    Object.assign(e.currentTarget.style, { background: '#f9fafb', borderColor: '#e5e7eb' });
                  }
                }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={s.optionCode}>{trip.trip_code}</div>
                  <span style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: '9999px',
                    backgroundColor: (trip.status === 'Selesai' ? '#dcfce7' :
                                      trip.status === 'Dalam Perjalanan' ? '#dbeafe' :
                                      trip.status === 'Terkonfirmasi' ? '#fef9c3' :
                                      trip.status === 'Batal' ? '#fee2e2' : '#f3f4f6'),
                    color: (trip.status === 'Selesai' ? '#15803d' :
                            trip.status === 'Dalam Perjalanan' ? '#1d4ed8' :
                            trip.status === 'Terkonfirmasi' ? '#a16207' :
                            trip.status === 'Batal' ? '#b91c1c' : '#4b5563')
                  }}>
                    {trip.status || 'Perencanaan'}
                  </span>
                </div>
                <div style={s.optionName}>{trip.trip_name}{isDisabled ? ' (Sudah ada itinerary)' : ''}</div>
                <div style={s.optionSub}>
                  {trip.trip_category && `${trip.trip_category} • `}
                  {trip.start_date}
                </div>
              </div>
            );
          })}
        </div>

        {/* Buttons */}
        <div style={s.buttonGroup}>
          <button style={s.btn('secondary')} onClick={onClose} type="button">
            Batal
          </button>
          <button
            style={s.btn('primary')}
            onClick={handleSelect}
            disabled={!selectedTrip}
            type="button"
          >
            Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
}
