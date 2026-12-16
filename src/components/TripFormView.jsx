import React, { useState, useEffect } from 'react';
import { X, Globe, Lock, ClipboardList, Tag, Plus, Trash2 } from 'lucide-react';

const BLUE   = '#1e9dbf';
const ORANGE = '#f5921e';

// ── Struktur hierarki dari diagram ─────────────────────────────────────────
const SHARED_DURATIONS = {
  'Via Pelni':    ['5D4N', '4D3N', '3D3N', '3D2N'],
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
  'Via Pelni:3D3N':    ['Bitung', 'Ternate', 'Bacan', 'Sanana', 'Namlea', 'Ambon', 'Banda'],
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
  'Via Pelni:3D3N': {
    "Bitung": 3800000,
    "Ternate": 3550000,
    "Bacan": 3450000,
    "Sanana": 3350000,
    "Namlea": 3150000,
    "Ambon": 2999000,
    "Banda": 2800000
  },
  'Via Fastboat:4D3N': {
    "Ambon (Executive)": 4200000,
    "Ambon (VIP)": 4600000,
    "Ambon (Premium)": 5100000,
    "Banda Neira": 2999000
  }
};

const COMMON_START_POINTS = [
  'Jakarta', 'Surabaya', 'Makassar', 'Bau-Bau', 'Bitung', 'Ternate',
  'Bacan', 'Sanana', 'Namlea', 'Ambon', 'Banda', 'Banda Neira',
];

const STATUS_OPTIONS  = ['Perencanaan', 'Terkonfirmasi', 'Dalam Perjalanan', 'Selesai', 'Batal'];
const COLOR_OPTIONS   = ['Biru', 'Orange', 'Hijau', 'Merah', 'Ungu', 'Pink', 'Kuning', 'Abu'];

const COLOR_DOTS = {
  Biru: '#3b82f6', Orange: '#f97316', Hijau: '#22c55e', Merah: '#ef4444',
  Ungu: '#a855f7', Pink: '#ec4899', Kuning: '#eab308', Abu: '#9ca3af',
};

/* ── Styles ─────────────────────────────────────────────────────────────── */
const s = {
  container: {
    background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 16,
    boxShadow: '0 2px 10px rgba(0,0,0,.04)', maxWidth: 920, margin: '0 auto', width: '100%',
    display: 'flex', flexDirection: 'column', overflow: 'hidden',
  },
  header: {
    padding: '14px 20px', borderBottom: '1px solid #e2eaed',
    background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexShrink: 0,
  },
  headerTitle: { fontSize: 16, fontWeight: 700, color: '#0f172a', margin: 0 },
  closeBtn: {
    background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 8,
    width: 34, height: 34, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    color: '#475569', cursor: 'pointer', flexShrink: 0,
  },
  title: { fontSize: 20, fontWeight: 800, color: '#111827', margin: 0, marginBottom: 20 },
  footer: {
    display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap',
    gap: 10, padding: '14px 20px', borderTop: '1px solid #e2eaed', background: '#f8fafc', flexShrink: 0,
  },
  body: { flex: 1, padding: '18px 20px' },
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
  grid2: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 14 },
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
  categoryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12, marginBottom: 16 },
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
  chipRow: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  chip: {
    border: '1.5px solid #e5e7eb', borderRadius: 8, padding: '6px 12px',
    cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#6b7280',
    background: '#fff', transition: 'all .15s',
  },
  chipActive: { borderColor: BLUE, background: '#e8f7fb', color: BLUE },
  mepoChipActive: { borderColor: ORANGE, background: '#fff7ed', color: ORANGE },
  divider: { height: 1, background: '#f3f4f6', margin: '4px 0 16px' },
  btnPrimary: {
    background: `linear-gradient(135deg,${BLUE},#27b5d8)`,
    border: 0, borderRadius: 9, boxShadow: `0 2px 8px rgba(30,157,191,.25)`,
    color: '#fff', cursor: 'pointer', fontWeight: 700, minHeight: 40, padding: '0 20px',
  },
  btnSecondary: {
    background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: 9,
    color: '#374151', cursor: 'pointer', fontWeight: 600, minHeight: 40, padding: '0 16px',
  },
};

function FieldLabel({ children }) {
  return <span style={s.label}>{children}</span>;
}

function Chip({ label, active, onClick, variant = 'blue' }) {
  return (
    <button type="button" onClick={onClick} style={{ ...s.chip, ...(active ? (variant === 'orange' ? s.mepoChipActive : s.chipActive) : {}) }}>
      {label}
    </button>
  );
}

function generateTripCode(category, transport, duration, mepo, existingTrips = []) {
  const catCode = category === 'Open Trip' ? 'OT' : 'PT';
  const transCode = transport ? transport.replace('Via ', '').replace('Pelni', 'PNI').replace('Fastboat', 'FBT').replace('Pesawat', 'PSW').toUpperCase() : '';
  const durCode = duration ? duration.replace(/[^0-9DN]/gi, '') : '';
  const parts = [catCode, transCode, durCode].filter(Boolean);
  const prefix = parts.join('-');
  const existing = (existingTrips || []).map(t => t.trip_code || '').filter(c => c.startsWith(prefix)).map(c => {
    const num = parseInt(c.split('-').pop(), 10);
    return isNaN(num) ? 0 : num;
  });
  const next = existing.length ? Math.max(...existing) + 1 : 1;
  return `${prefix}-${String(next).padStart(3, '0')}`;
}

export function TripFormView({ onClose, onSubmit, loading, existingTrips = [], editingData = null }) {
  const isEdit = !!editingData;
  const [category, setCategory] = useState('');
  const [transport, setTransport] = useState('');
  const [duration, setDuration] = useState('');
  const [mepo, setMepo] = useState('');
  const [tripName, setTripName] = useState('');
  const [tripCode, setTripCode] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [quota, setQuota] = useState('');
  const [mepoPrices, setMepoPrices] = useState({});
  const [selectedStartPoints, setSelectedStartPoints] = useState([]);
  const [customStartPoint, setCustomStartPoint] = useState('');
  const [waLink, setWaLink] = useState('');
  const [status, setStatus] = useState('Perencanaan');
  const [colorTag, setColorTag] = useState('');
  const [transportIncluded, setTransportIncluded] = useState(false);
  const [promoRules, setPromoRules] = useState([]);

  useEffect(() => {
    if (editingData) {
      setCategory(editingData.trip_category || '');
      setTransport(editingData.trip_type || '');
      setDuration(editingData.duration || '');
      setMepo(editingData.meeting_point || '');
      setTripName(editingData.trip_name || '');
      setTripCode(editingData.trip_code || '');
      setStartDate(editingData.start_date || '');
      setEndDate(editingData.end_date || '');
      setQuota(editingData.quota ? String(editingData.quota) : '');
      setMepoPrices(editingData.mepo_prices || {});
      const fromField = editingData.meeting_point
        ? editingData.meeting_point.split(',').map(x => x.trim()).filter(Boolean)
        : [];
      const fromPrices = editingData.trip_category !== 'Private Trip' && editingData.mepo_prices
        ? Object.keys(editingData.mepo_prices)
        : [];
      setSelectedStartPoints(Array.from(new Set([...fromField, ...fromPrices])));
      setWaLink(editingData.wa_group_link || '');
      setStatus(editingData.status || 'Perencanaan');
      setColorTag(editingData.color_tag || '');
      setTransportIncluded(!!editingData.transport_included);
      let parsedPromos = editingData.promo_rules || [];
      if (typeof parsedPromos === 'string') {
        try { parsedPromos = JSON.parse(parsedPromos); } catch { parsedPromos = []; }
      }
      setPromoRules(Array.isArray(parsedPromos) ? parsedPromos : []);
    }
  }, [editingData]);

  useEffect(() => { if (!isEdit) setTripCode(generateTripCode(category, transport, duration, '', existingTrips)); }, [category, transport, duration, isEdit]);

  useEffect(() => {
    if (!isEdit && category && transport && duration) {
      const presetPoints = TRIP_STRUCTURE[category]?.mepos?.[`${transport}:${duration}`] || [];
      setSelectedStartPoints(presetPoints);
      if (category === 'Open Trip') {
        const defaults = DEFAULT_MEPO_PRICES[`${transport}:${duration}`];
        setMepoPrices(defaults ? { ...defaults } : {});
      }
    }
  }, [category, transport, duration, isEdit]);

  const struct = TRIP_STRUCTURE[category];
  const transportOptions = struct?.transports || [];
  const durationOptions = (struct?.durations?.[transport]) || [];
  const presetMepoOptions = struct?.mepos?.[`${transport}:${duration}`] || [];
  const mepoOptions = selectedStartPoints.length > 0 ? selectedStartPoints : presetMepoOptions;

  const addStartPoint = (name) => {
    const clean = String(name || '').trim();
    if (!clean) return;
    if (!selectedStartPoints.some(p => p.toLowerCase() === clean.toLowerCase())) {
      setSelectedStartPoints(prev => [...prev, clean]);
    }
    setCustomStartPoint('');
  };

  const removeStartPoint = (name) => {
    setSelectedStartPoints(prev => prev.filter(p => p !== name));
  };

  function handleSubmit(e) {
    e.preventDefault();
    if (!category) return alert('Pilih Jenis Trip (Open / Private)');
    if (!transport) return alert('Pilih transportasi');
    if (!duration)  return alert('Pilih durasi');
    if (!tripName.trim()) return alert('Isi Nama Trip');

    const cleanedMepoPrices = {};
    for (const [k, v] of Object.entries(mepoPrices)) {
      if (!v) continue;
      if (category === 'Open Trip' && selectedStartPoints.length > 0 && !selectedStartPoints.includes(k)) continue;
      cleanedMepoPrices[k] = parseFloat(v);
    }

    const cleanedPromoRules = (promoRules || [])
      .map(r => ({
        label: String(r.label || '').trim(),
        discount: Number(String(r.discount || '').replace(/\D/g, '') || 0),
        quota: r.quota ? parseInt(String(r.quota).replace(/\D/g, ''), 10) : null,
        until_date: r.until_date || null,
      }))
      .filter(r => r.discount > 0);

    const payload = {
      trip_category: category,
      trip_type: transport,
      duration: duration || '',
      meeting_point: selectedStartPoints.length ? selectedStartPoints.join(', ') : null,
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
      promo_rules: cleanedPromoRules.length ? cleanedPromoRules : null,
    };

    onSubmit(payload);
  }

  return (
    <div style={s.container}>
      {/* Header */}
      <div style={s.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            onClick={onClose}
            style={{ ...s.btnSecondary, minHeight: 34, padding: '0 12px', fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 5 }}
          >
            ← Kembali
          </button>
          <h2 style={s.headerTitle}>{isEdit ? 'Edit Trip' : 'Tambah Trip'}</h2>
        </div>
        <button
          style={s.closeBtn}
          onClick={onClose}
          type="button"
          title="Tutup"
          aria-label="Tutup"
          onMouseEnter={e => e.currentTarget.style.background = '#e2e8f0'}
          onMouseLeave={e => e.currentTarget.style.background = '#f1f5f9'}
        >
          <X size={18} />
        </button>
      </div>

      {/* Body */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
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

            {/* Info Start Point — tampil setelah durasi dipilih, bisa custom per trip */}
            {duration && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ ...s.stepBadge, background: ORANGE }}>4</span>
                  {category === 'Private Trip' ? (
                    <>
                      <span style={{ fontWeight: 700, fontSize: 13, color: '#111827' }}>Start Point</span>
                      <span style={{ marginLeft: 8, fontSize: 11, color: ORANGE, fontWeight: 600, background: '#fff7ed', border: '1px solid #fcd9a0', borderRadius: 5, padding: '1px 7px' }}>
                        Bisa disesuaikan jika perlu
                      </span>
                    </>
                  ) : (
                    <>
                      <span style={{ fontWeight: 700, fontSize: 13, color: '#111827' }}>Start Point Tersedia (Custom per Trip)</span>
                      <span style={{ marginLeft: 8, fontSize: 11, color: '#6b7280', fontWeight: 500 }}>
                        — hapus yang tidak dilewati kapal atau tambah pelabuhan baru
                      </span>
                    </>
                  )}
                </div>
                <div style={{
                  background: '#fff7ed',
                  border: '1.5px dashed #fcd9a0',
                  borderRadius: 10,
                  padding: '12px 14px',
                  display: 'flex', flexDirection: 'column', gap: 10,
                }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {selectedStartPoints.length === 0 ? (
                      <span style={{ fontSize: 12, color: '#9ca3af' }}>Belum ada Start Point dipilih. Tambahkan dari daftar di bawah atau ketik manual.</span>
                    ) : (
                      selectedStartPoints.map(m => (
                        <span key={m} style={{
                          background: '#fff',
                          border: '1.5px solid #fcd9a0',
                          borderRadius: 7,
                          padding: '4px 8px 4px 10px',
                          fontSize: 12,
                          fontWeight: 600,
                          color: ORANGE,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}>
                          {m}
                          <button
                            type="button"
                            onClick={() => removeStartPoint(m)}
                            title={`Hapus ${m}`}
                            style={{
                              border: 0, background: '#fee2e2', color: '#dc2626',
                              borderRadius: '50%', width: 16, height: 16, fontSize: 11, fontWeight: 700,
                              cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0,
                            }}
                          >
                            ×
                          </button>
                        </span>
                      ))
                    )}
                  </div>

                  {/* Input tambah custom start point */}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      style={{ ...s.input, flex: '1 1 200px', background: '#fff', height: 36 }}
                      value={customStartPoint}
                      onChange={e => setCustomStartPoint(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addStartPoint(customStartPoint);
                        }
                      }}
                      placeholder="Ketik Start Point custom (mis: Sorong, Tual)..."
                    />
                    <button
                      type="button"
                      onClick={() => addStartPoint(customStartPoint)}
                      style={{
                        background: ORANGE, color: '#fff', border: 0, borderRadius: 8,
                        padding: '0 14px', height: 36, fontSize: 12, fontWeight: 700, cursor: 'pointer',
                      }}
                    >
                      + Tambah Start Point
                    </button>
                  </div>

                  {/* Quick-add preset ports */}
                  {(() => {
                    const pool = Array.from(new Set([...presetMepoOptions, ...COMMON_START_POINTS]))
                      .filter(p => !selectedStartPoints.some(sp => sp.toLowerCase() === p.toLowerCase()));
                    if (pool.length === 0) return null;
                    return (
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 11, color: '#92400e', fontWeight: 600 }}>Tambah cepat:</span>
                        {pool.map(p => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => addStartPoint(p)}
                            style={{
                              background: '#fff', border: '1px solid #fed7aa', borderRadius: 999,
                              padding: '2px 9px', fontSize: 11, fontWeight: 600, color: '#b45309', cursor: 'pointer',
                            }}
                          >
                            + {p}
                          </button>
                        ))}
                      </div>
                    );
                  })()}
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

                {/* Harga Open Trip — per Start Point */}
                {category === 'Open Trip' && selectedStartPoints.length > 0 && (
                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1.5px dashed #e5e7eb' }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 4 }}>Harga per Start Point</p>
                    <p style={{ fontSize: 11, color: '#6b7280', marginBottom: 10 }}>Harga otomatis terisi, bisa diubah manual</p>
                    <div style={s.grid2}>
                      {selectedStartPoints.map(m => (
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

                {/* Promo & Diskon Custom */}
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1.5px dashed #e5e7eb' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#374151', margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Tag size={14} color={ORANGE} /> Promo &amp; Diskon Custom (Opsional)
                      </p>
                      <p style={{ fontSize: 11, color: '#6b7280', margin: '2px 0 0' }}>
                        Atur potongan harga otomatis berdasarkan urutan pendaftar pertama atau sebelum tanggal tertentu
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {promoRules.length === 0 && (
                        <button
                          type="button"
                          onClick={() => setPromoRules([
                            { label: 'Early Bird 5 Orang Pertama', discount: 400000, quota: 5, until_date: '' },
                            { label: 'Promo Daftar Awal', discount: 200000, quota: '', until_date: '' },
                          ])}
                          style={{
                            background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 7,
                            padding: '5px 10px', fontSize: 11.5, fontWeight: 600, color: '#c2410c', cursor: 'pointer',
                          }}
                        >
                          Pakai Contoh (400rb / 200rb)
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setPromoRules(prev => [...prev, { label: '', discount: '', quota: '', until_date: '' }])}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 4,
                          background: '#e0f2fe', border: '1px solid #bae6fd', borderRadius: 7,
                          padding: '5px 10px', fontSize: 12, fontWeight: 600, color: '#0369a1', cursor: 'pointer',
                        }}
                      >
                        <Plus size={13} /> Tambah Tier Promo
                      </button>
                    </div>
                  </div>

                  {promoRules.length === 0 ? (
                    <div style={{ fontSize: 12, color: '#9ca3af', background: '#fff', border: '1px dashed #d1d5db', borderRadius: 9, padding: '10px 12px' }}>
                      Belum ada promo. Klik <b>+ Tambah Tier Promo</b> jika ingin memberikan potongan harga untuk pendaftar awal.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {promoRules.map((rule, idx) => (
                        <div key={idx} style={{ background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: 10, padding: 12 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                            <span style={{ fontSize: 11.5, fontWeight: 700, color: BLUE }}>
                              Tier #{idx + 1} {idx === 0 ? '(Prioritas Pertama)' : '(Berikutnya)'}
                            </span>
                            <button
                              type="button"
                              onClick={() => setPromoRules(prev => prev.filter((_, i) => i !== idx))}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4,
                                background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6,
                                padding: '3px 8px', fontSize: 11, fontWeight: 600, color: '#dc2626', cursor: 'pointer',
                              }}
                            >
                              <Trash2 size={12} /> Hapus
                            </button>
                          </div>
                          <div style={s.grid2}>
                            <div>
                              <FieldLabel>Nama / Keterangan Promo</FieldLabel>
                              <input
                                style={s.input}
                                type="text"
                                value={rule.label || ''}
                                onChange={e => setPromoRules(prev => prev.map((r, i) => i === idx ? { ...r, label: e.target.value } : r))}
                                placeholder="mis: Early Bird 5 Orang Pertama"
                              />
                            </div>
                            <div>
                              <FieldLabel>Potongan Harga / Orang (Rp) *</FieldLabel>
                              <input
                                style={{ ...s.input, fontWeight: 700, color: '#0369a1' }}
                                type="text"
                                inputMode="numeric"
                                value={rule.discount ? Number(String(rule.discount).replace(/\D/g, '') || 0).toLocaleString('id-ID') : ''}
                                onChange={e => setPromoRules(prev => prev.map((r, i) => i === idx ? { ...r, discount: e.target.value.replace(/\D/g, '') } : r))}
                                placeholder="mis: 400.000"
                              />
                            </div>
                            <div>
                              <FieldLabel>Batas Kuota (Orang Pertama)</FieldLabel>
                              <input
                                style={s.input}
                                type="number"
                                min="1"
                                value={rule.quota ?? ''}
                                onChange={e => setPromoRules(prev => prev.map((r, i) => i === idx ? { ...r, quota: e.target.value } : r))}
                                placeholder="Kosongkan = orang seterusnya"
                              />
                            </div>
                            <div>
                              <FieldLabel>Berlaku Sampai Tanggal</FieldLabel>
                              <input
                                style={s.input}
                                type="date"
                                value={rule.until_date || ''}
                                onChange={e => setPromoRules(prev => prev.map((r, i) => i === idx ? { ...r, until_date: e.target.value } : r))}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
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
            <button style={s.btnSecondary} type="button" onClick={onClose}>Batal</button>
            <button style={{ ...s.btnPrimary, opacity: loading ? 0.6 : 1 }} type="submit" disabled={loading}>
              {loading ? 'Menyimpan...' : (isEdit ? 'Simpan Perubahan' : 'Tambah Trip')}
            </button>
          </div>
        </form>
    </div>
  );
}
