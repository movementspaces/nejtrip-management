import React, { useState, useEffect } from 'react';
import { X, Globe, Lock, ClipboardList } from 'lucide-react';

const BLUE   = '#1e9dbf';
const ORANGE = '#f5921e';

// ── Struktur hierarki dari diagram ─────────────────────────────────────────
const SHARED_DURATIONS = {
  'Via Pelni':    ['5D4N', '4D3N', '3D2N'],
  'Via Fastboat': ['4D3N'],
  'Via Pesawat':  ['3D2N'],
};

// Private Trip: durasi yang tersedia per transport
const PRIVATE_DURATIONS = {
  'Via Pelni':    ['4D3N'],
  'Via Fastboat': ['4D3N'],
  'Via Pesawat':  ['3D2N'],
};

const SHARED_MEPOS = {
  'Via Pelni:5D4N':    ['Jakarta', 'Surabaya', 'Makassar', 'Bau-Bau', 'Ambon', 'Banda Neira'],
  'Via Pelni:4D3N':    ['Ambon', 'Banda Neira'],
  'Via Pelni:3D2N':    ['Ambon', 'Banda Neira'],
  'Via Fastboat:4D3N': ['Ambon (Executive)', 'Ambon (VIP)', 'Ambon (Premium)', 'Banda Neira'],
  'Via Pesawat:3D2N':  ['Ambon', 'Banda Neira'],
};

// Private Trip: start point selalu Banda Neira
const PRIVATE_MEPOS = Object.fromEntries(
  Object.keys(SHARED_MEPOS).map(k => [k, ['Banda Neira']])
);

const TRANSPORTS = ['Via Pelni', 'Via Fastboat', 'Via Pesawat'];

const TRIP_STRUCTURE = {
  'Open Trip': {
    transports: TRANSPORTS,
    durations:  SHARED_DURATIONS,
    mepos:      SHARED_MEPOS,
  },
  'Private Trip': {
    transports: TRANSPORTS,
    durations:  PRIVATE_DURATIONS,
    mepos:      PRIVATE_MEPOS,
  },
};

// Harga Private Trip per orang (berdasarkan jumlah peserta)
const PRIVATE_TRIP_PRICES = {
  '1 Orang': 6900000,
  '2 Orang': 4500000,
  '3 Orang': 4000000,
  '4 Orang': 3700000,
  '5 Orang': 3500000,
};

const DEFAULT_MEPO_PRICES = {
  'Via Pelni:5D4N': {
    "Jakarta": 4700000,
    "Surabaya": 4400000,
    "Makassar": 3900000,
    "Bau-Bau": 3500000,
    "Ambon": 3200000,
    "Banda Neira": 2700000
  },
  'Via Pelni:4D3N': {
    "Ambon": 3599000,
    "Banda Neira": 2999000
  },
  'Via Fastboat:4D3N': {
    "Ambon (Executive)": 4200000,
    "Ambon (VIP)": 4600000,
    "Ambon (Premium)": 5100000,
    "Banda Neira": 2999000
  }
};

const STATUS_OPTIONS  = ['Perencanaan', 'Terkonfirmasi', 'Dalam Perjalanan', 'Selesai', 'Batal'];
const COLOR_OPTIONS   = ['Biru', 'Orange', 'Hijau', 'Merah', 'Ungu', 'Pink', 'Kuning', 'Abu'];

const COLOR_DOTS = {
  Biru: '#3b82f6', Orange: '#f97316', Hijau: '#22c55e', Merah: '#ef4444',
  Ungu: '#a855f7', Pink: '#ec4899', Kuning: '#eab308', Abu: '#9ca3af',
};

/* ── Styles ─────────────────────────────────────────────────────────────── */
const s = {
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 12, zIndex: 50,
  },
  modal: {
    background: '#fff', borderRadius: 20,
    boxShadow: '0 24px 80px rgba(0,0,0,.2)',
    display: 'flex', flexDirection: 'column',
    maxHeight: '95dvh', width: '100%', maxWidth: 640,
    overflow: 'hidden',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '16px 20px', borderBottom: '1.5px solid #f3f4f6', flexShrink: 0,
  },
  headerTitle: { margin: 0, fontSize: 16, fontWeight: 700, color: '#111827' },
  closeBtn: {
    background: '#f3f4f6', border: 0, borderRadius: 8, color: '#6b7280',
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 32, height: 32, transition: 'background .15s',
  },
  body: { flex: 1, overflowY: 'auto', padding: '16px 20px' },
  footer: {
    display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
    gap: 10, padding: '14px 24px 20px', borderTop: '1.5px solid #f3f4f6', flexShrink: 0,
  },
  cancelBtn: {
    background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: 9,
    color: '#374151', cursor: 'pointer', fontWeight: 600, minHeight: 40, padding: '0 16px',
  },
  submitBtn: {
    background: `linear-gradient(135deg,${BLUE},#27b5d8)`,
    border: 0, borderRadius: 9, boxShadow: `0 2px 8px rgba(30,157,191,.25)`,
    color: '#fff', cursor: 'pointer', fontWeight: 700, minHeight: 40, padding: '0 20px',
    transition: 'opacity .15s',
  },
  label: { display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 },
  input: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 9,
    color: '#111827', fontSize: 13, height: 40, padding: '0 12px', width: '100%',
    boxSizing: 'border-box', fontFamily: 'inherit', outline: 'none',
    transition: 'border-color .15s',
  },
  select: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 9,
    color: '#111827', fontSize: 13, height: 40, padding: '0 12px', width: '100%',
    boxSizing: 'border-box', fontFamily: 'inherit', outline: 'none', cursor: 'pointer',
    transition: 'border-color .15s',
  },
  grid2: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 14 },
  grid1: { display: 'grid', gridTemplateColumns: '1fr', gap: 14 },
  section: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 12,
    padding: '16px 18px', marginBottom: 16,
  },
  sectionTitle: { margin: '0 0 14px', fontSize: 13, fontWeight: 700, color: '#374151', letterSpacing: '.02em' },
  stepBadge: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 20, height: 20, borderRadius: '50%', background: BLUE,
    color: '#fff', fontSize: 11, fontWeight: 700, marginRight: 8, flexShrink: 0,
  },

  /* Category selector cards */
  categoryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 12, marginBottom: 16 },
  categoryCard: {
    border: '2px solid #e5e7eb', borderRadius: 12, padding: '14px 16px',
    cursor: 'pointer', transition: 'all .18s', background: '#fff',
    display: 'flex', flexDirection: 'column', gap: 4,
  },
  categoryCardActive: {
    borderColor: BLUE, background: '#f0fafd',
    boxShadow: `0 0 0 3px rgba(30,157,191,.12)`,
  },
  categoryTitle: { fontSize: 14, fontWeight: 700, color: '#111827' },
  categoryDesc: { fontSize: 11, color: '#6b7280' },

  /* Transport/Durasi chips */
  chipRow: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  chip: {
    border: '1.5px solid #e5e7eb', borderRadius: 8, padding: '6px 12px',
    cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#6b7280',
    background: '#fff', transition: 'all .15s',
  },
  chipActive: { borderColor: BLUE, background: '#e8f7fb', color: BLUE },

  /* MEPO chips */
  mepoChipActive: { borderColor: ORANGE, background: '#fff7ed', color: ORANGE },

  divider: { height: 1, background: '#f3f4f6', margin: '4px 0 16px' },
};

function FieldLabel({ children }) {
  return <span style={s.label}>{children}</span>;
}

function Chip({ label, active, onClick, variant = 'blue' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        ...s.chip,
        ...(active ? (variant === 'orange' ? s.mepoChipActive : s.chipActive) : {}),
      }}
    >
      {label}
    </button>
  );
}

/* ── Utility ──────────────────────────────────────────────────────────────── */
function generateTripCode(category, transport, duration, mepo, existingTrips = []) {
  // E.g. OT-PNI-5D4N-JKT-001, PT-AMB-001
  const catCode = category === 'Open Trip' ? 'OT' : 'PT';
  const transCode = transport
    ? transport.replace('Via ', '').replace('Pelni', 'PNI').replace('Fastboat', 'FBT').replace('Pesawat', 'PSW').toUpperCase()
    : '';
  const durCode = duration ? duration.replace(/[^0-9DN]/gi, '') : '';
  const mepoCode = mepo
    ? mepo.slice(0, 3).toUpperCase().replace('-', '')
    : '';

  const parts = [catCode, transCode, durCode, mepoCode].filter(Boolean);
  const prefix = parts.join('-');

  const existing = (existingTrips || [])
    .map(t => t.trip_code || '')
    .filter(c => c.startsWith(prefix))
    .map(c => {
      const num = parseInt(c.split('-').pop(), 10);
      return isNaN(num) ? 0 : num;
    });

  const next = existing.length ? Math.max(...existing) + 1 : 1;
  return `${prefix}-${String(next).padStart(3, '0')}`;
}

/* ── Main Component ─────────────────────────────────────────────────────── */
export function TripModal({ isOpen, onClose, onSubmit, loading, existingTrips = [], editingData = null }) {
  const isEdit = !!editingData;

  const [category, setCategory]   = useState('');
  const [transport, setTransport] = useState('');
  const [duration, setDuration]   = useState('');
  const [mepo, setMepo]           = useState('');
  const [tripName, setTripName]   = useState('');
  const [tripCode, setTripCode]   = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate]     = useState('');
  const [quota, setQuota]         = useState('');
  const [mepoPrices, setMepoPrices] = useState({});
  const [waLink, setWaLink]       = useState('');
  const [status, setStatus]       = useState('Perencanaan');
  const [colorTag, setColorTag]   = useState('');
  const [transportIncluded, setTransportIncluded] = useState(false);

  // Populate form when editing
  useEffect(() => {
    if (editingData) {
      setCategory(editingData.trip_category || '');
      
      let inferredTransport = editingData.trip_type || '';
      if (!inferredTransport && editingData.trip_category === 'Open Trip') {
        const nameStr = (editingData.trip_name || '').toLowerCase();
        if (nameStr.includes('fastboat')) inferredTransport = 'Via Fastboat';
        else if (nameStr.includes('pesawat')) inferredTransport = 'Via Pesawat';
        else inferredTransport = 'Via Pelni';
      }
      setTransport(inferredTransport);
      
      setDuration(editingData.duration || '');
      setMepo(editingData.meeting_point || '');
      setTripName(editingData.trip_name || '');
      setTripCode(editingData.trip_code || '');
      setStartDate(editingData.start_date || '');
      setEndDate(editingData.end_date || '');
      setQuota(editingData.quota ? String(editingData.quota) : '');
      setMepoPrices(editingData.mepo_prices || {});
      setWaLink(editingData.wa_group_link || '');
      setStatus(editingData.status || 'Perencanaan');
      setColorTag(editingData.color_tag || '');
      setTransportIncluded(!!editingData.transport_included);
    } else {
      // Reset all
      setCategory('');
      setTransport('');
      setDuration('');
      setMepo('');
      setTripName('');
      setTripCode('');
      setStartDate('');
      setEndDate('');
      setQuota('');
      setMepoPrices({});
      setWaLink('');
      setStatus('Perencanaan');
      setColorTag('');
      setTransportIncluded(false);
    }
  }, [editingData, isOpen]);

  // Auto-reset cascade when higher-level selection changes
  useEffect(() => { if (isEdit) return; setTransport(''); setDuration(''); }, [category, isEdit]);
  useEffect(() => { if (isEdit) return; setDuration(''); }, [transport, isEdit]);

  // Auto-fill default MEPO prices untuk Open Trip saja
  useEffect(() => {
    if (isEdit || !category || category === 'Private Trip') return;
    if (transport && duration) {
      const key = `${transport}:${duration}`;
      const defaults = DEFAULT_MEPO_PRICES[key];
      if (defaults) setMepoPrices(defaults);
    }
  }, [transport, duration, category, isEdit]);

  // Auto-fill harga Private Trip (per jumlah orang) saat category = Private Trip
  useEffect(() => {
    if (isEdit || category !== 'Private Trip') return;
    setMepoPrices({ ...PRIVATE_TRIP_PRICES });
  }, [category, isEdit]);

  // Auto-generate trip_code from selections (add mode only)
  useEffect(() => {
    if (isEdit) return;
    if (!category) return;
    const code = generateTripCode(category, transport, duration, '', existingTrips);
    setTripCode(code);
  }, [category, transport, duration, isEdit]);

  if (!isOpen) return null;

  // Derive options from structure
  const struct = TRIP_STRUCTURE[category];
  const transportOptions = struct?.transports || [];
  const durationOptions  = (struct?.durations?.[transport]) || [];
  const mepoOptions      = struct?.mepos?.[`${transport}:${duration}`] || [];

  function handleSubmit(e) {
    e.preventDefault();
    if (!category) return alert('Pilih Jenis Trip (Open / Private)');
    if (!transport) return alert('Pilih transportasi');
    if (!duration)  return alert('Pilih durasi');
    if (!tripName.trim()) return alert('Isi Nama Trip');

    const cleanedMepoPrices = {};
    for (const [k, v] of Object.entries(mepoPrices)) {
      if (v) cleanedMepoPrices[k] = parseFloat(v);
    }

    const payload = {
      trip_category: category,
      trip_type: transport,
      duration: duration || '',
      meeting_point: mepoOptions.length ? mepoOptions.join(', ') : null,
      trip_name: tripName.trim(),
      trip_code: tripCode,
      start_date: startDate || null,
      end_date: endDate || null,
      quota: quota ? parseInt(quota, 10) : null,
      mepo_prices: Object.keys(cleanedMepoPrices).length ? cleanedMepoPrices : null,
      transport_included: transportIncluded,
      wa_group_link: waLink || null,
      status,
      color_tag: colorTag || null,
    };

    onSubmit(payload);
  }

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={s.header}>
          <h2 style={s.headerTitle}>{isEdit ? 'Edit Trip' : 'Tambah Trip'}</h2>
          <button style={s.closeBtn} onClick={onClose} type="button"
            onMouseEnter={e => e.currentTarget.style.background = '#e5e7eb'}
            onMouseLeave={e => e.currentTarget.style.background = '#f3f4f6'}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div style={s.body}>

            {/* STEP 1 — Jenis Trip */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10 }}>
                <span style={s.stepBadge}>1</span>
                <span style={{ fontWeight: 700, fontSize: 13, color: '#111827' }}>Jenis Trip</span>
              </div>
              <div style={s.categoryGrid}>
                {['Open Trip', 'Private Trip'].map(cat => (
                  <div key={cat}
                    style={{ ...s.categoryCard, ...(category === cat ? s.categoryCardActive : {}) }}
                    onClick={() => setCategory(cat)}
                    role="button" tabIndex={0}
                    onKeyDown={e => e.key === 'Enter' && setCategory(cat)}
                  >
                    {cat === 'Open Trip'
                      ? <Globe size={20} color={category === cat ? BLUE : '#9ca3af'} />
                      : <Lock size={20} color={category === cat ? BLUE : '#9ca3af'} />}
                    <span style={s.categoryTitle}>{cat}</span>
                    <span style={s.categoryDesc}>
                      {cat === 'Open Trip' ? 'Via Pelni, Fastboat, atau Pesawat' : 'Trip khusus / rombongan'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* STEP 2 — Transportasi */}
            {category && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10 }}>
                  <span style={s.stepBadge}>2</span>
                  <span style={{ fontWeight: 700, fontSize: 13, color: '#111827' }}>Transportasi</span>
                </div>
                <div style={s.chipRow}>
                  {transportOptions.map(t => (
                    <Chip key={t} label={t} active={transport === t} onClick={() => setTransport(t)} />
                  ))}
                </div>
              </div>
            )}

            {/* STEP 3 — Durasi */}
            {category && transport && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10 }}>
                  <span style={s.stepBadge}>3</span>
                  <span style={{ fontWeight: 700, fontSize: 13, color: '#111827' }}>Durasi</span>
                </div>
                <div style={s.chipRow}>
                  {durationOptions.map(d => (
                    <Chip key={d} label={d} active={duration === d} onClick={() => setDuration(d)} />
                  ))}
                  <Chip 
                    label="Lainnya" 
                    active={!durationOptions.includes(duration) && duration !== ''} 
                    onClick={() => setDuration(' ')} 
                  />
                </div>
                {(!durationOptions.includes(duration) && duration !== '') && (
                  <input
                    style={{ ...s.input, marginTop: 8 }}
                    placeholder="Ketik durasi custom (cth: 6D5N)"
                    value={duration.trim()}
                    onChange={e => setDuration(e.target.value)}
                    onFocus={e => e.target.style.borderColor = BLUE}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                )}
              </div>
            )}

            {/* Info MEPO — tampil setelah durasi dipilih */}
            {duration && mepoOptions.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ ...s.stepBadge, background: ORANGE }}>4</span>
                  {category === 'Private Trip' ? (
                    <>
                      <span style={{ fontWeight: 700, fontSize: 13, color: '#111827' }}>Start Point</span>
                      <span style={{ marginLeft: 8, fontSize: 11, color: ORANGE, fontWeight: 600, background: '#fff7ed', border: '1px solid #fcd9a0', borderRadius: 5, padding: '1px 7px' }}>
                        Fixed — hanya Banda Neira
                      </span>
                    </>
                  ) : (
                    <>
                      <span style={{ fontWeight: 700, fontSize: 13, color: '#111827' }}>MEPO Tersedia</span>
                      <span style={{ marginLeft: 8, fontSize: 11, color: '#6b7280', fontWeight: 500 }}>
                        — dipilih peserta saat booking
                      </span>
                    </>
                  )}
                </div>
                <div style={{
                  background: '#fff7ed',
                  border: '1.5px dashed #fcd9a0',
                  borderRadius: 10,
                  padding: '10px 14px',
                  display: 'flex', flexWrap: 'wrap', gap: 8,
                }}>
                  {mepoOptions.map(m => (
                    <span key={m} style={{
                      background: '#fff',
                      border: '1.5px solid #fcd9a0',
                      borderRadius: 7,
                      padding: '4px 10px',
                      fontSize: 12,
                      fontWeight: 600,
                      color: ORANGE,
                    }}>{m}</span>
                  ))}
                </div>
              </div>
            )}



            {/* Divider sebelum detail */}
            {category && <div style={s.divider} />}

            {/* Detail Trip */}
            {category && (
              <div style={s.section}>
                <p style={{ ...s.sectionTitle, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <ClipboardList size={15} color='#374151' /> Detail Trip
                </p>
                <div style={s.grid1}>
                  <div>
                    <FieldLabel>Nama Trip *</FieldLabel>
                    <input style={s.input} value={tripName} onChange={e => setTripName(e.target.value)}
                      placeholder="cth: Open Trip Banda Neira Jul 2025"
                      onFocus={e => e.target.style.borderColor = BLUE}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'} required />
                  </div>
                  <div>
                    <FieldLabel>Kode Trip (auto)</FieldLabel>
                    <input style={{ ...s.input, background: '#f3f4f6', color: '#9ca3af', cursor: 'not-allowed' }}
                      value={tripCode} readOnly />
                  </div>
                </div>

                <div style={{ ...s.grid2, marginTop: 14 }}>
                  <div>
                    <FieldLabel>Tanggal Mulai</FieldLabel>
                    <input style={s.input} type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
                      onFocus={e => e.target.style.borderColor = BLUE}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                  </div>
                  <div>
                    <FieldLabel>Tanggal Selesai</FieldLabel>
                    <input style={s.input} type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
                      onFocus={e => e.target.style.borderColor = BLUE}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                  </div>
                  <div>
                    <FieldLabel>Kuota Peserta</FieldLabel>
                    <input style={s.input} type="number" min="1" value={quota} onChange={e => setQuota(e.target.value)}
                      placeholder="mis: 15"
                      onFocus={e => e.target.style.borderColor = BLUE}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                  </div>
                  <div>
                    <FieldLabel>Status</FieldLabel>
                    <select style={s.select} value={status} onChange={e => setStatus(e.target.value)}
                      onFocus={e => e.target.style.borderColor = BLUE}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'}>
                      {STATUS_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                </div>

                {/* Harga Open Trip — per Meeting Point */}
                {category === 'Open Trip' && mepoOptions.length > 0 && (
                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1.5px dashed #e5e7eb' }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 4 }}>Harga per Meeting Point</p>
                    <p style={{ fontSize: 11, color: '#6b7280', marginBottom: 10 }}>Harga otomatis terisi, bisa diubah manual</p>
                    <div style={s.grid2}>
                      {mepoOptions.map(m => (
                        <div key={m}>
                          <FieldLabel>{m}</FieldLabel>
                          <input style={s.input} type="text"
                            value={mepoPrices[m] ? Number(mepoPrices[m]).toLocaleString('id-ID') : ''}
                            onChange={e => setMepoPrices({ ...mepoPrices, [m]: e.target.value.replace(/\D/g, '') })}
                            placeholder="mis: 3.500.000"
                            onFocus={e => e.target.style.borderColor = BLUE}
                            onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Harga Private Trip — per jumlah orang, start point: Banda Neira */}
                {category === 'Private Trip' && (
                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1.5px dashed #e5e7eb' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#374151', margin: 0 }}>Harga per Orang</p>
                      <span style={{
                        fontSize: 11, fontWeight: 600, color: ORANGE,
                        background: '#fff7ed', border: '1px solid #fcd9a0',
                        borderRadius: 6, padding: '2px 8px'
                      }}>📍 Start: Banda Neira</span>
                    </div>
                    <p style={{ fontSize: 11, color: '#6b7280', marginBottom: 10 }}>
                      Harga bervariasi sesuai jumlah peserta dalam satu rombongan
                    </p>
                    <div style={s.grid2}>
                      {Object.keys(PRIVATE_TRIP_PRICES).map(slot => (
                        <div key={slot}>
                          <FieldLabel>{slot}</FieldLabel>
                          <input style={s.input} type="text"
                            value={mepoPrices[slot] ? Number(mepoPrices[slot]).toLocaleString('id-ID') : ''}
                            onChange={e => setMepoPrices({ ...mepoPrices, [slot]: e.target.value.replace(/\D/g, '') })}
                            placeholder="mis: 6.900.000"
                            onFocus={e => e.target.style.borderColor = BLUE}
                            onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ marginTop: 14 }}>
                  <FieldLabel>Link Grup WA</FieldLabel>
                  <input style={s.input} type="url" value={waLink} onChange={e => setWaLink(e.target.value)}
                    placeholder="https://chat.whatsapp.com/..."
                    onFocus={e => e.target.style.borderColor = BLUE}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                </div>

                <div style={{ marginTop: 14, display: 'flex', gap: 16, alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <FieldLabel>Warna Tag</FieldLabel>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                      {COLOR_OPTIONS.map(c => (
                        <button key={c} type="button"
                          onClick={() => setColorTag(colorTag === c ? '' : c)}
                          title={c}
                          style={{
                            width: 26, height: 26, borderRadius: '50%',
                            background: COLOR_DOTS[c],
                            border: colorTag === c ? '3px solid #111827' : '3px solid transparent',
                            cursor: 'pointer', transition: 'border .15s',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#374151' }}>
                    <input type="checkbox" checked={transportIncluded} onChange={e => setTransportIncluded(e.target.checked)}
                      style={{ width: 16, height: 16, accentColor: BLUE }} />
                    Transport Termasuk
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div style={s.footer}>
            <button style={s.cancelBtn} type="button" onClick={onClose}>Batal</button>
            <button style={{ ...s.submitBtn, opacity: loading ? 0.6 : 1 }} type="submit" disabled={loading}>
              {isEdit ? 'Simpan Perubahan' : 'Tambah Trip'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
