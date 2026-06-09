import React, { useState } from 'react';
import { Plus, X, Trash2 } from 'lucide-react';

const BLUE = '#1e9dbf';

const s = {
  wrapper: { display: 'flex', flexDirection: 'column', gap: 16 },
  
  card: {
    background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 14,
    padding: '16px'
  },

  label: { color: '#6b7280', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 6 },
  select: {
    background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 8,
    color: '#111827', height: 36, padding: '0 10px', fontSize: 13,
    outline: 'none', transition: 'border-color .15s', fontFamily: 'inherit', width: '100%'
  },
  input: {
    background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 8,
    color: '#111827', height: 36, padding: '0 10px', fontSize: 13,
    outline: 'none', transition: 'border-color .15s', fontFamily: 'inherit'
  },

  daysGrid: { display: 'grid', gap: 12 },
  dayCard: {
    background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 10,
    padding: '12px'
  },
  dayHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  dayNum: { fontSize: 12, fontWeight: 700, color: '#111827' },
  dayDeleteBtn: { background: 'transparent', border: 0, color: '#dc2626', cursor: 'pointer', padding: 0, display: 'flex' },

  activitiesGrid: { display: 'grid', gap: 8 },
  activityRow: {
    background: '#fff', border: '1px solid #d1d5db', borderRadius: 8,
    padding: '8px 10px', display: 'grid', gridTemplateColumns: 'auto auto 1fr auto', gap: 8, alignItems: 'center'
  },
  activityRow: {
    background: '#fff', border: '1px solid #d1d5db', borderRadius: 8,
    padding: '8px 10px', display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 8, alignItems: 'center'
  },
  timeInput: { width: '100%' },
  titleInput: { width: '100%' },
  activityDeleteBtn: { background: 'transparent', border: 0, color: '#dc2626', cursor: 'pointer', padding: 0, display: 'flex' },

  addActivityBtn: {
    background: 'transparent', border: `1px solid ${BLUE}`, borderRadius: 8,
    color: BLUE, fontWeight: 600, padding: '6px 10px', fontSize: 12,
    cursor: 'pointer', transition: 'background .15s', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 8
  },
  addDayBtn: {
    background: 'transparent', border: `1px solid ${BLUE}`, borderRadius: 8,
    color: BLUE, fontWeight: 600, padding: '8px 12px', fontSize: 12,
    cursor: 'pointer', transition: 'background .15s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 12
  },

  buttonGroup: { display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 },
  btn: (variant = 'primary') => ({
    background: variant === 'primary' ? `linear-gradient(135deg,${BLUE},#27b5d8)` : '#f3f4f6',
    border: variant === 'secondary' ? '1px solid #d1d5db' : 0,
    borderRadius: 8, boxShadow: variant === 'primary' ? `0 2px 6px rgba(30,157,191,.2)` : 'none',
    color: variant === 'secondary' ? '#374151' : '#fff',
    fontWeight: 600, padding: '10px 16px', fontSize: 12,
    cursor: 'pointer', transition: 'opacity .15s'
  }),

  message: {
    background: '#e8f7fb', border: '1px solid #9ddaeb', borderRadius: 8,
    color: '#0f7a96', fontSize: 12, padding: '10px 14px', marginBottom: 12
  },
};

export function ItineraryForm({ trips = [], loading = false, message = '', onSave = () => {}, onCancel = () => {} }) {
  const [selectedTrip, setSelectedTrip] = useState('');
  const [days, setDays] = useState([{ dayNumber: 1, activities: [] }]);

  if (!trips.length) {
    return (
      <div style={s.wrapper}>
        <div style={s.message}>Tidak ada trip tersedia. Buat trip terlebih dahulu.</div>
      </div>
    );
  }

  const addDay = () => {
    setDays(prev => [...prev, { dayNumber: prev.length + 1, activities: [] }]);
  };

  const removeDay = (idx) => {
    setDays(prev => prev.filter((_, i) => i !== idx));
  };

  const addActivityToDay = (dayIdx) => {
    setDays(prev => {
      const newDays = [...prev];
      newDays[dayIdx].activities.push({ time: '', title: '' });
      return newDays;
    });
  };

  const updateActivity = (dayIdx, actIdx, field, value) => {
    setDays(prev => {
      const newDays = [...prev];
      newDays[dayIdx].activities[actIdx][field] = value;
      return newDays;
    });
  };

  const removeActivity = (dayIdx, actIdx) => {
    setDays(prev => {
      const newDays = [...prev];
      newDays[dayIdx].activities.splice(actIdx, 1);
      return newDays;
    });
  };

  const handleSave = async () => {
    if (!selectedTrip) {
      alert('Pilih trip terlebih dahulu');
      return;
    }

    const items = [];
    days.forEach((day, dayIdx) => {
      day.activities.forEach((act) => {
        if (act.title) {
          items.push({
            trip_id: selectedTrip,
            day_number: dayIdx + 1,
            activity_time: act.time || null,
            activity_title: act.title
          });
        }
      });
    });
    
    if (items.length === 0) {
      alert('Tambahkan minimal 1 kegiatan');
      return;
    }

    await onSave(items);
  };

  return (
    <div style={s.wrapper}>
      {message && <p style={s.message}>{message}</p>}

      {/* Trip Selection */}
      <div style={s.card}>
        <div style={{ marginBottom: 8 }}>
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
      </div>

      {selectedTrip && (
        <>
          {/* Itinerary */}
          <div style={s.card}>
            <div style={{ marginBottom: 10 }}>
              <div style={s.label}>Itinerary</div>
            </div>

            <div style={s.daysGrid}>
              {days.map((day, dayIdx) => (
                <div key={dayIdx} style={s.dayCard}>
                  <div style={s.dayHeader}>
                    <span style={s.dayNum}>Hari {dayIdx + 1}</span>
                    {days.length > 1 && (
                      <button
                        style={s.dayDeleteBtn}
                        onClick={() => removeDay(dayIdx)}
                        type="button"
                        title="Hapus hari"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>

                  <div style={s.activitiesGrid}>
                    {day.activities.map((act, actIdx) => (
                      <div key={actIdx} style={s.activityRow}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 8, alignItems: 'center' }}>
                          <input
                            type="time"
                            value={act.time}
                            onChange={e => updateActivity(dayIdx, actIdx, 'time', e.target.value)}
                            style={{ ...s.input, ...s.timeInput }}
                          />
                          <input
                            type="text"
                            value={act.title}
                            onChange={e => updateActivity(dayIdx, actIdx, 'title', e.target.value)}
                            placeholder="Kegiatan"
                            style={{ ...s.input, ...s.titleInput }}
                          />
                        </div>
                        <button
                          style={s.activityDeleteBtn}
                          onClick={() => removeActivity(dayIdx, actIdx)}
                          type="button"
                          title="Hapus"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    style={s.addActivityBtn}
                    onClick={() => addActivityToDay(dayIdx)}
                    type="button"
                  >
                    <Plus size={14} /> Tambah Kegiatan
                  </button>
                </div>
              ))}
            </div>

            <button
              style={s.addDayBtn}
              onClick={addDay}
              type="button"
            >
              <Plus size={14} /> Tambah Hari
            </button>
          </div>

          {/* Buttons */}
          <div style={s.buttonGroup}>
            <button
              style={s.btn('secondary')}
              onClick={onCancel}
              disabled={loading}
              type="button"
            >
              Batal
            </button>
            <button
              style={s.btn('primary')}
              onClick={handleSave}
              disabled={loading || !selectedTrip}
              type="button"
            >
              {loading ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
