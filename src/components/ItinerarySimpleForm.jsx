import React, { useState } from 'react';
import { TripSelectionModal } from './TripSelectionModal.jsx';
import { Lightbulb, Check } from 'lucide-react';

const BLUE = '#1e9dbf';

const s = {
  wrapper: { display: 'flex', flexDirection: 'column', gap: 20 },
  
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

export function ItinerarySimpleForm({ trips = [], existingItineraries = [], loading = false, message = '', onSave = () => {}, onCancel = () => {} }) {
  const [showTripModal, setShowTripModal] = useState(true);
  const [tripSelected, setTripSelected] = useState(false);
  const [tripId, setTripId] = useState('');
  const [description, setDescription] = useState('');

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
    if (mode === 'trip') {
      setTripId(value);
      setTripSelected(true);
    } else if (mode === 'batch') {
      // For batch, use first trip in batch as reference
      const batchTrips = trips.filter(t => {
        const match = String(t.trip_name || '').match(/\(?(batch\s*\d+)\)?/i);
        const batch = match ? match[1].replace(/\s+/g, ' ').trim() : 'Tanpa Batch';
        return batch === value;
      });
      if (batchTrips.length > 0) {
        setTripId(batchTrips[0].id);
      }
      setTripSelected(true);
    }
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

    if (!description.trim()) {
      alert('Masukkan deskripsi itinerary');
      return;
    }

    // Save as single record with full description
    const payload = {
      trip_id: tripId,
      activity_title: 'Itinerary',
      notes: description.trim()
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
          {/* Trip Info */}
          <div style={s.tripInfo}>
            <p style={s.tripCode}>{trip.trip_code}</p>
            <p style={s.tripName}>{trip.trip_name}</p>
            {trip.trip_type && (
              <p style={{ fontSize: 11, color: '#6b7280', margin: '6px 0 0' }}>
                {trip.trip_type} • {trip.trip_category}
              </p>
            )}
            <button
              style={{
                background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: 8,
                color: '#374151', fontWeight: 600, padding: '9px 16px', fontSize: 12,
                cursor: 'pointer', transition: 'background .15s', marginTop: 10
              }}
              onClick={handleChangeTripSelection}
              type="button"
            >
              Ubah Trip
            </button>
          </div>

          {/* Itinerary Description */}
          <div style={s.card}>
            <div style={s.label}>Deskripsi Itinerary</div>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={`Hari 1:\n• 08:00 - Kumpul di meeting point\n• 10:00 - Berangkat ke destinasi`}
              style={s.textarea}
              onFocus={e => e.target.style.borderColor = BLUE}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'}
            />
            <div style={s.hint} className="flex gap-2">
              <Lightbulb size={16} className="shrink-0 mt-0.5" />
              <span>Tips: Gunakan Enter untuk baris baru, •/- untuk bullet points. Anda bisa menambahkan waktu (08:00), aktivitas, catatan apapun dalam format bebas.</span>
            </div>
          </div>

          {/* Buttons */}
          <div style={s.buttonGroup}>
            <button
              style={s.btn('secondary')}
              onClick={onCancel}
              disabled={loading}
              type="button"
            >
              ← Kembali
            </button>
            <button
              style={s.btn('primary')}
              onClick={handleSave}
              disabled={loading || !tripId}
              type="button"
            >
              {loading ? 'Menyimpan...' : <><Check size={16} /> Simpan Itinerary</>}
            </button>
          </div>
        </>
      ) : (
        !showTripModal && <div style={s.emptyState}>Pilih trip untuk memulai membuat itinerary</div>
      )}
    </div>
  );
}
