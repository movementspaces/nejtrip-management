import React, { useState } from 'react';
import { ItineraryBoard, parseNotesToDays, serializeDaysToNotes } from './ItineraryBoard.jsx';
import { Check } from 'lucide-react';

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
    padding: '12px 14px',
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
    margin: 0
  }
};

export function ItinerarySimpleEditForm({ trip, employees = [], existingItineraries = [], loading = false, message = '', onSave = () => {}, onCancel = () => {} }) {
  // Extract notes from existing itineraries (should only be one record per trip)
  const existingRecord = existingItineraries.length > 0 ? existingItineraries[0] : null;
  const [days, setDays] = useState(() => parseNotesToDays(existingRecord?.notes, trip?.duration));

  const handleSave = async () => {
    const serialized = serializeDaysToNotes(days);
    if (!serialized.trim()) {
      alert('Masukkan minimal satu kegiatan itinerary');
      return;
    }

    // Delete old record and insert new one
    const itemsToDelete = existingRecord ? [existingRecord.id] : [];
    const itemsToInsert = [{
      trip_id: trip.id,
      day_number: 1,
      activity_title: `Itinerary ${trip.trip_name}`,
      activity_time: null,
      notes: serialized.trim()
    }];

    await onSave({ itemsToInsert, itemsToDelete });
  };

  return (
    <div style={s.wrapper}>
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
          disabled={loading}
          type="button"
        >
          {loading ? 'Menyimpan...' : <><Check size={15} /> Simpan Perubahan</>}
        </button>
      </div>

      {message && (
        <div style={{
          ...s.message,
          ...(message.includes('Gagal') && s.messageError)
        }}>
          {message}
        </div>
      )}

      {/* Trip Info */}
      <div style={s.tripInfo}>
        <p style={s.tripCode}>{trip.trip_code}</p>
        <p style={s.tripName}>{trip.trip_name}</p>
        {trip.trip_type && (
          <p style={{ fontSize: 11, color: '#6b7280', margin: '6px 0 0' }}>
            {trip.trip_type} • {trip.trip_category}
          </p>
        )}
      </div>

      {/* Itinerary Drag & Drop Board */}
      <div style={s.card}>
        <div style={s.label}>Edit &amp; Atur Urutan Itinerary</div>
        <ItineraryBoard days={days} onChange={setDays} employees={employees} />
      </div>
    </div>
  );
}
