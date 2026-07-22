import React, { useState } from 'react';
import { TripSelectionModal } from './TripSelectionModal.jsx';
import { Check } from 'lucide-react';

const BLUE = '#1e9dbf';

const s = {
  wrapper: { display: 'flex', flexDirection: 'column', gap: 20 },
  card: {
    background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 14,
    boxShadow: '0 1px 3px rgba(0,0,0,.05)', padding: '20px'
  },
  sectionTitle: { fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '.05em' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 },
  label: { color: '#6b7280', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em' },
  textarea: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 8,
    color: '#111827', padding: '12px', fontSize: 13,
    outline: 'none', transition: 'border-color .15s',
    fontFamily: 'inherit', minHeight: 100, resize: 'none'
  },
  message: {
    background: '#e8f7fb', border: '1px solid #9ddaeb', borderRadius: 9,
    color: '#0f7a96', fontSize: 13, padding: '12px 16px', marginBottom: 16
  },
  buttonGroup: { display: 'flex', gap: 12, justifyContent: 'space-between', marginTop: 28 },
  btn: (variant) => ({
    background: variant === 'primary' ? `linear-gradient(135deg,${BLUE},#27b5d8)` : '#f3f4f6',
    border: variant === 'primary' ? 0 : '1px solid #d1d5db',
    borderRadius: 8, boxShadow: variant === 'primary' ? `0 2px 8px rgba(30,157,191,.2)` : 'none',
    color: variant === 'primary' ? '#fff' : '#374151',
    fontWeight: 600, padding: '11px 20px', fontSize: 13,
    cursor: 'pointer', transition: 'opacity .15s'
  }),
};

export function EvaluationForm({ editing = null, trips = [], existingEvaluations = [], loading = false, message = '', onSave = () => {}, onCancel = () => {} }) {
  const [showTripModal, setShowTripModal] = useState(!editing); // Skip modal if editing
  const [tripSelected, setTripSelected] = useState(!!editing); // Already selected if editing
  const [tripId, setTripId] = useState(editing?.trip_id || '');
  const [batchName, setBatchName] = useState('');
  const [kritik, setKritik] = useState(() => {
    if (!editing?.notes) return '';
    const parts = editing.notes.split('\n\n');
    return parts[0]?.replace('Kritik: ', '') || '';
  });
  const [saran, setSaran] = useState(() => {
    if (!editing?.notes) return '';
    const parts = editing.notes.split('\n\n');
    return parts[1]?.replace('Saran: ', '') || '';
  });

  const selectedTrip = trips.find(t => t.id === tripId);

  const handleTripModalSelect = (mode, value) => {
    if (mode === 'trip') {
      setTripId(value);
      setBatchName('');
      setTripSelected(true);
    } else if (mode === 'batch') {
      // For batch, store batch name and use first trip in batch as reference
      setBatchName(value);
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
    if (!tripId && !batchName) {
      alert('Pilih trip atau batch terlebih dahulu');
      return;
    }

    const payload = {
      trip_id: tripId,
      hotel_rating: null,
      transport_rating: null,
      tl_rating: null,
      documentation_rating: null,
      notes: `Kritik: ${kritik}\n\nSaran: ${saran}`,
    };

    if (editing) {
      // Update existing evaluation
      payload.id = editing.id;
    }

    // Clear form after save (only if not editing)
    if (!editing) {
      setKritik('');
      setSaran('');
      setTripSelected(false);
      setTripId('');
      setBatchName('');
    }

    await onSave([payload], editing);
  };

  return (
    <div style={s.wrapper}>
      {/* Trip Selection Modal */}
      <TripSelectionModal
        isOpen={showTripModal}
        trips={trips}
        disabledTripIds={existingEvaluations.filter(e => !editing || e.id !== editing.id).map(e => e.trip_id)}
        onSelect={handleTripModalSelect}
        onClose={onCancel}
      />

      {message && <p style={s.message}>{message}</p>}

      {tripSelected && (
        <>
          {/* Selected Trip Info Card */}
          <div style={s.card}>
            <h3 style={s.sectionTitle}>{batchName ? 'Batch Terpilih' : 'Trip Terpilih'}</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
              <div>
                {batchName ? (
                  <>
                    <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 4px' }}>
                      Via Pelni — {batchName}
                    </p>
                    <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
                      Evaluasi untuk semua trip dalam batch ini
                    </p>
                  </>
                ) : (
                  <>
                    <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 4px' }}>
                      {selectedTrip?.trip_code} - {selectedTrip?.trip_name}
                    </p>
                    <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
                      {selectedTrip?.trip_type} • {selectedTrip?.trip_category}
                    </p>
                  </>
                )}
              </div>
              <button
                style={{
                  background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: 8,
                  color: '#374151', fontWeight: 600, padding: '9px 16px', fontSize: 12,
                  cursor: 'pointer', transition: 'background .15s'
                }}
                onClick={handleChangeTripSelection}
                type="button"
              >
                Ubah {batchName ? 'Batch' : 'Trip'}
              </button>
            </div>
          </div>

          {/* Evaluation Card */}
          <div style={s.card}>
            <h3 style={s.sectionTitle}>{editing ? 'Edit Evaluasi' : 'Kritik & Saran'}</h3>

            <div style={s.formGroup}>
              <label style={s.label}>Kritik</label>
              <textarea
                value={kritik}
                onChange={e => setKritik(e.target.value)}
                placeholder="Masukkan kritik atau feedback negatif tentang trip..."
                style={s.textarea}
              />
            </div>

            <div style={s.formGroup}>
              <label style={s.label}>Saran</label>
              <textarea
                value={saran}
                onChange={e => setSaran(e.target.value)}
                placeholder="Masukkan saran atau rekomendasi untuk perbaikan..."
                style={s.textarea}
              />
            </div>
          </div>

          {/* Action Buttons */}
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
              disabled={loading}
              type="button"
            >
              {loading ? 'Menyimpan...' : editing ? <><Check size={16} /> Perbarui Evaluasi</> : <><Check size={16} /> Simpan Evaluasi</>}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
