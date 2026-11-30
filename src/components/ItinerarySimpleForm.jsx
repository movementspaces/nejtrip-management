import React, { useState } from 'react';
import { TripSelectionModal } from './TripSelectionModal.jsx';
import { ItineraryBoard, buildTemplateDays, parseNotesToDays, serializeDaysToNotes } from './ItineraryBoard.jsx';
import { Check, Copy } from 'lucide-react';
import { SearchableSelect } from './SearchableSelect.jsx';

const BLUE = '#1e9dbf';

const s = {
  wrapper: { display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 760, width: '100%', margin: '0 auto' },
  
  card: {
    background: '#fff',
    border: '1.5px solid #e2eaed',
    borderRadius: 14,
    boxShadow: '0 1px 3px rgba(0,0,0,.05)',
    padding: '20px'
  },

  label: {
    color: '#6b7280',
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '.04em',
    marginBottom: 8
  },

  textarea: {
    background: '#f9fafb',
    border: '1.5px solid #e5e7eb',
    borderRadius: 8,
    color: '#111827',
    padding: '14px',
    fontSize: 13,
    outline: 'none',
    transition: 'border-color .15s, box-shadow .15s',
    fontFamily: 'inherit',
    minHeight: 300,
    resize: 'vertical',
    lineHeight: 1.6,
    width: '100%',
    boxSizing: 'border-box'
  },

  hint: {
    color: '#d1d5db',
    fontSize: 12,
    marginTop: 8,
    lineHeight: 1.5
  },

  message: {
    background: '#e8f7fb',
    border: '1px solid #9ddaeb',
    borderRadius: 9,
    color: '#0f7a96',
    fontSize: 13,
    padding: '12px 16px',
    marginBottom: 0
  },

  messageError: {
    background: '#fee2e2',
    border: '1px solid #fecaca',
    color: '#991b1b'
  },

  buttonGroup: {
    display: 'flex',
    gap: 12,
    justifyContent: 'space-between',
    marginTop: 20
  },

  btn: (variant = 'primary') => ({
    background: variant === 'primary' ? `linear-gradient(135deg,${BLUE},#27b5d8)` : '#f3f4f6',
    border: variant === 'secondary' ? '1px solid #d1d5db' : 0,
    borderRadius: 8,
    boxShadow: variant === 'primary' ? `0 2px 8px rgba(30,157,191,.2)` : 'none',
    color: variant === 'primary' ? '#fff' : '#374151',
    fontWeight: 600,
    padding: '11px 20px',
    fontSize: 13,
    cursor: 'pointer',
    transition: 'opacity .15s',
    minHeight: 40
  }),

  tripInfo: {
    background: '#f0fafb',
    border: '1px solid #a5dae8',
    borderRadius: 8,
    padding: '16px 14px',
    marginBottom: 0
  },

  tripCode: {
    fontSize: 12,
    fontWeight: 700,
    color: BLUE,
    margin: '0 0 4px'
  },

  tripName: {
    fontSize: 13,
    fontWeight: 600,
    color: '#111827',
    margin: '0 0 4px'
  },

  emptyState: {
    color: '#9ca3af',
    fontSize: 13,
    padding: '20px',
    textAlign: 'center'
  }
};

export function ItinerarySimpleForm({ trips = [], employees = [], initialTrip = null, existingItineraries = [], loading = false, message = '', onSave = () => {}, onCancel = () => {} }) {
  const [showTripModal, setShowTripModal] = useState(!initialTrip);
  const [tripSelected, setTripSelected] = useState(Boolean(initialTrip));
  const [tripId, setTripId] = useState(initialTrip?.id || '');
  const [days, setDays] = useState(() => {
    const preset = String(initialTrip?.duration || '').toUpperCase().includes('5D') ? '5D4N' : '4D3N';
    return buildTemplateDays(preset);
  });

  if (!trips.length) {
    return (
      <div style={s.wrapper}>
        <div style={{ ...s.message, ...s.messageError }}>
          Tidak ada trip tersedia. Buat trip terlebih dahulu.
        </div>
      </div>
    );
  }

  const trip = trips.find(t => t.id === tripId);

  const handleTripModalSelect = (mode, value) => {
    let chosenTrip = null;
    if (mode === 'trip') {
      setTripId(value);
      setTripSelected(true);
      chosenTrip = trips.find(t => t.id === value);
    } else if (mode === 'batch') {
      // For batch, use first trip in batch as reference
      const batchTrips = trips.filter(t => {
        const match = String(t.trip_name || '').match(/\(?(batch\s*\d+)\)?/i);
        const batch = match ? match[1].replace(/\s+/g, ' ').trim() : 'Tanpa Batch';
        return batch === value;
      });
      if (batchTrips.length > 0) {
        setTripId(batchTrips[0].id);
        chosenTrip = batchTrips[0];
      }
      setTripSelected(true);
    }
    const preset = String(chosenTrip?.duration || '').toUpperCase().includes('5D') ? '5D4N' : '4D3N';
    setDays(buildTemplateDays(preset));
    setShowTripModal(false);
  };

  const handleChangeTripSelection = () => {
    setShowTripModal(true);
  };

  const handleSave = async () => {
    if (!tripId) {
      alert('Pilih trip terlebih dahulu');
      return;
    }

    const serialized = serializeDaysToNotes(days);
    if (!serialized.trim()) {
      alert('Masukkan minimal satu kegiatan itinerary');
      return;
    }

    // Save as single record with full description
    const payload = {
      trip_id: tripId,
      activity_title: 'Itinerary',
      notes: serialized.trim()
    };

    await onSave([payload]);
  };

  return (
    <div style={s.wrapper}>
      {/* Trip Selection Modal */}
      <TripSelectionModal
        isOpen={showTripModal}
        trips={trips}
        disabledTripIds={existingItineraries.map(it => it.trip_id)}
        onSelect={handleTripModalSelect}
        onClose={onCancel}
      />

      {message && (
        <div style={{
          ...s.message,
          ...(message.includes('Gagal') && s.messageError)
        }}>
          {message}
        </div>
      )}

      {tripSelected && trip ? (
        <>
          {/* Top Action Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <button
              style={{ ...s.btn('secondary'), background: '#fff', padding: '8px 14px', minHeight: 38 }}
              onClick={onCancel}
              disabled={loading}
              type="button"
            >
              ← Kembali
            </button>
            <button
              style={{ ...s.btn('primary'), padding: '8px 16px', minHeight: 38, display: 'inline-flex', alignItems: 'center', gap: 6 }}
              onClick={handleSave}
              disabled={loading || !tripId}
              type="button"
            >
              {loading ? 'Menyimpan...' : <><Check size={15} /> Simpan Itinerary</>}
            </button>
          </div>

          {/* Trip Info & Copy Template */}
          <div style={s.tripInfo}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <p style={s.tripCode}>{trip.trip_code}</p>
                <p style={s.tripName}>{trip.trip_name}</p>
                {(trip.trip_type || trip.duration) && (
                  <p style={{ fontSize: 11, color: '#6b7280', margin: '4px 0 0' }}>
                    {[trip.trip_category, trip.trip_type, trip.duration].filter(Boolean).join(' • ')}
                  </p>
                )}
              </div>
              <button
                style={{
                  background: '#fff', border: '1px solid #d1d5db', borderRadius: 8,
                  color: '#374151', fontWeight: 600, padding: '8px 14px', fontSize: 12,
                  cursor: 'pointer', transition: 'background .15s',
                }}
                onClick={handleChangeTripSelection}
                type="button"
              >
                Ganti Trip
              </button>
            </div>

            {existingItineraries.length > 0 && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px dashed #a5dae8', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#0f7a96', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Copy size={13} /> Salin dari trip lain:
                </span>
                <div style={{ flex: '1 1 220px', maxWidth: 340 }}>
                  <SearchableSelect
                    value=""
                    clearable={false}
                    onChange={val => {
                      const src = existingItineraries.find(it => it.id === val);
                      if (src) {
                        setDays(parseNotesToDays(src.notes, trip.duration));
                      }
                    }}
                    placeholder="-- Pilih template itinerary yang sudah ada --"
                    searchPlaceholder="Cari trip template..."
                    style={{ minHeight: 34, height: 34, fontSize: 12, borderColor: '#bae6fd' }}
                    options={existingItineraries.map(it => {
                      const srcTrip = trips.find(t => t.id === it.trip_id);
                      return {
                        value: it.id,
                        label: srcTrip ? (srcTrip.trip_name || 'Trip') : it.activity_title,
                      };
                    })}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Itinerary Drag & Drop Board */}
          <div style={s.card}>
            <div style={s.label}>Susun Itinerary</div>
            <ItineraryBoard days={days} onChange={setDays} employees={employees} />
          </div>
        </>
      ) : (
        !showTripModal && <div style={s.emptyState}>Pilih trip untuk memulai membuat itinerary</div>
      )}
    </div>
  );
}
