import React, { useState } from 'react';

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

  select: {
    background: '#f9fafb',
    border: '1.5px solid #e5e7eb',
    borderRadius: 8,
    color: '#111827',
    height: 40,
    padding: '0 12px',
    fontSize: 13,
    outline: 'none',
    transition: 'border-color .15s, box-shadow .15s',
    fontFamily: 'inherit',
    width: '100%'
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
    color: '#9ca3af',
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
    color: variant === 'secondary' ? '#374151' : '#fff',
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
    padding: '12px 14px',
    marginBottom: 12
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
    margin: 0
  },

  emptyState: {
    color: '#9ca3af',
    fontSize: 13,
    padding: '20px',
    textAlign: 'center'
  }
};

export function ItinerarySimpleForm({ trips = [], loading = false, message = '', onSave = () => {}, onCancel = () => {} }) {
  const [selectedTrip, setSelectedTrip] = useState('');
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

  const trip = trips.find(t => t.id === selectedTrip);

  const handleSave = async () => {
    if (!selectedTrip) {
      alert('Pilih trip terlebih dahulu');
      return;
    }

    if (!description.trim()) {
      alert('Masukkan deskripsi itinerary');
      return;
    }

    // Save as single record with full description
    const payload = {
      trip_id: selectedTrip,
      day_number: 1,
      activity_title: `Itinerary ${trips.find(t => t.id === selectedTrip)?.trip_name || 'Trip'}`,
      activity_time: null,
      notes: description.trim()
    };

    await onSave([payload]);
  };

  return (
    <div style={s.wrapper}>
      {message && (
        <div style={{
          ...s.message,
          ...(message.includes('Gagal') && s.messageError)
        }}>
          {message}
        </div>
      )}

      {/* Trip Selection */}
      <div style={s.card}>
        <div style={s.label}>Pilih Trip</div>
        <select
          value={selectedTrip}
          onChange={e => setSelectedTrip(e.target.value)}
          style={s.select}
          onFocus={e => e.target.style.borderColor = BLUE}
          onBlur={e => e.target.style.borderColor = '#e5e7eb'}
        >
          <option value="">-- Pilih Trip --</option>
          {trips.map(trip => (
            <option key={trip.id} value={trip.id}>
              {trip.trip_code} - {trip.trip_name}
            </option>
          ))}
        </select>
      </div>

      {selectedTrip && trip && (
        <>
          {/* Trip Info Display */}
          <div style={s.tripInfo}>
            <p style={s.tripCode}>{trip.trip_code}</p>
            <p style={s.tripName}>{trip.trip_name}</p>
            {trip.trip_type && (
              <p style={{ fontSize: 11, color: '#6b7280', margin: '6px 0 0' }}>
                {trip.trip_type} • {trip.trip_category}
              </p>
            )}
          </div>

          {/* Itinerary Description */}
          <div style={s.card}>
            <div style={s.label}>Deskripsi Itinerary</div>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={`Masukkan semua kegiatan di sini. Contoh:\n\nHari 1:\n• 08:00 - Kumpul di meeting point\n• 10:00 - Berangkat ke destinasi\n• 12:00 - Makan siang\n• 14:00 - Snorkeling\n• 18:00 - Kembali ke penginapan\n\nHari 2:\n• 07:00 - Sarapan\n• 08:00 - Hiking ke bukit\n• 12:00 - Makan siang\n• 15:00 - Istirahat\n• 18:00 - Makan malam`}
              style={s.textarea}
              onFocus={e => e.target.style.borderColor = BLUE}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'}
            />
            <div style={s.hint}>
              💡 Tips: Gunakan Enter untuk baris baru, •/- untuk bullet points. Anda bisa menambahkan waktu (08:00), aktivitas, catatan apapun dalam format bebas.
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
              disabled={loading || !selectedTrip}
              type="button"
            >
              {loading ? 'Menyimpan...' : '✓ Simpan Itinerary'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
