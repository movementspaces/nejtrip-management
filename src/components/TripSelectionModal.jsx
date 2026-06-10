import React, { useState } from 'react';
import { X } from 'lucide-react';

const BLUE = '#1e9dbf';

const s = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000
  },
  modal: {
    background: '#fff', borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    padding: '28px', maxWidth: 500, width: '90%', maxHeight: '80vh', overflowY: 'auto'
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 18, fontWeight: 700, color: '#111827', margin: 0 },
  closeBtn: { background: 'transparent', border: 0, color: '#9ca3af', cursor: 'pointer', padding: 0, display: 'flex' },
  tabGroup: { display: 'flex', gap: 10, marginBottom: 20 },
  tab: (active) => ({
    background: active ? BLUE : '#f3f4f6',
    border: 0, borderRadius: 8, color: active ? '#fff' : BLUE, fontWeight: 600,
    padding: '10px 18px', fontSize: 13, cursor: 'pointer', transition: 'background .15s'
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
  const [selectedType, setSelectedType] = useState('');
  const [selectedTrip, setSelectedTrip] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');

  // Group trips by trip_type
  const groupedByType = {};
  
  trips.forEach(trip => {
    const type = trip.trip_type || 'Lainnya';
    if (!groupedByType[type]) {
      groupedByType[type] = { individual: [], batches: {} };
    }
    
    // For Via Pelni, group by batch
    if (type === 'Via Pelni') {
      const match = String(trip.trip_name || '').match(/\(?(batch\s*\d+)\)?/i);
      const batch = match ? match[1].replace(/\s+/g, ' ').trim() : 'Tanpa Batch';
      if (!groupedByType[type].batches[batch]) groupedByType[type].batches[batch] = [];
      groupedByType[type].batches[batch].push(trip);
    } else {
      groupedByType[type].individual.push(trip);
    }
  });

  const tripTypes = Object.keys(groupedByType).sort();
  const currentType = selectedType || tripTypes[0];
  const currentData = groupedByType[currentType];
  const isBatchMode = currentType === 'Via Pelni' && Object.keys(currentData.batches).length > 0;

  const handleSelect = () => {
    if (isBatchMode && selectedBatch) {
      onSelect('batch', selectedBatch);
    } else if (!isBatchMode && selectedTrip) {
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
            <X size={24} />
          </button>
        </div>

        {/* Type Tabs */}
        <div style={s.tabGroup}>
          {tripTypes.map(type => (
            <button
              key={type}
              style={s.tab(selectedType === type || (!selectedType && type === tripTypes[0]))}
              onClick={() => {
                setSelectedType(type);
                setSelectedTrip('');
                setSelectedBatch('');
              }}
              type="button"
            >
              {type}
            </button>
          ))}
        </div>

        {/* Options List */}
        <div style={s.optionsList}>
          {isBatchMode ? (
            // Via Pelni: Show batches
            Object.keys(currentData.batches).sort().map(batch => {
              const batchTrips = currentData.batches[batch];
              const isDisabled = batchTrips.some(t => disabledTripIds.includes(t.id));
              return (
                <div
                  key={batch}
                  style={{
                    ...s.option,
                    ...(selectedBatch === batch ? s.optionHover : {}),
                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                    opacity: isDisabled ? 0.5 : 1,
                  }}
                  onClick={() => !isDisabled && setSelectedBatch(batch)}
                  onMouseEnter={e => !isDisabled && Object.assign(e.currentTarget.style, s.optionHover)}
                  onMouseLeave={e => {
                    if (selectedBatch !== batch && !isDisabled) {
                      Object.assign(e.currentTarget.style, { background: '#f9fafb', borderColor: '#e5e7eb' });
                    }
                  }}
                >
                  <div style={s.optionCode}>Via Pelni — {batch}{isDisabled ? ' (Sudah ada itinerary)' : ''}</div>
                  <div style={s.optionName}>{batchTrips.length} trip</div>
                  <div style={s.optionSub}>
                    {batchTrips.map(t => `${t.trip_code}`).join(', ')}
                  </div>
                </div>
              );
            })
          ) : (
            // Other types: Show individual trips
            currentData.individual.map(trip => {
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
                  }}
                >
                  <div style={s.optionCode}>{trip.trip_code}</div>
                  <div style={s.optionName}>{trip.trip_name}{isDisabled ? ' (Sudah ada itinerary)' : ''}</div>
                  <div style={s.optionSub}>
                    {trip.trip_category && `${trip.trip_category} • `}
                    {trip.start_date}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Buttons */}
        <div style={s.buttonGroup}>
          <button style={s.btn('secondary')} onClick={onClose} type="button">
            Batal
          </button>
          <button
            style={s.btn('primary')}
            onClick={handleSelect}
            disabled={isBatchMode ? !selectedBatch : !selectedTrip}
            type="button"
          >
            Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
}
