import React, { useState, useMemo } from 'react';
import { ArrowLeft, Check, ChevronDown, ChevronUp, User, Compass, Info } from 'lucide-react';
import { SearchableSelect } from './SearchableSelect.jsx';

const BLUE = '#1e9dbf';

const PARTICIPANT_STATUSES = [
  'Isi formulir',
  'DP',
  'Lunas',
  'Menunggu Refund',
  'Batal',
  'Batal & Refunded',
];

function formatRupiahInput(val) {
  const digits = String(val ?? '').replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('id-ID');
}

export function ParticipantEditView({
  participant,
  trips = [],
  form = {},
  onChange = () => {},
  onSubmit = () => {},
  onCancel = () => {},
  loading = false,
}) {
  const [tripSearch, setTripSearch] = useState('');
  const [showExtra, setShowExtra] = useState(() => {
    const st = (form.participant_status || '').toLowerCase();
    return st.includes('refund') || Boolean(form.refund_bank || form.refund_account || form.refund_name);
  });

  const setField = (name, value) => {
    onChange(prev => ({ ...prev, [name]: value }));
  };

  const selectedTrip = useMemo(
    () => (trips || []).find(t => String(t.id) === String(form.trip_id)),
    [trips, form.trip_id]
  );

  const filteredTrips = useMemo(() => {
    const q = tripSearch.trim().toLowerCase();
    const list = trips || [];
    if (!q) return list;
    return list.filter(t =>
      `${t.trip_code || ''} ${t.trip_name || ''} ${t.trip_type || ''}`.toLowerCase().includes(q) ||
      String(t.id) === String(form.trip_id)
    );
  }, [trips, tripSearch, form.trip_id]);

  const mepoOptions = useMemo(() => {
    if (!selectedTrip) return [];
    const fromField = selectedTrip.meeting_point
      ? selectedTrip.meeting_point.split(',').map(s => s.trim()).filter(Boolean)
      : [];
    const fromPrices = selectedTrip.mepo_prices ? Object.keys(selectedTrip.mepo_prices) : [];
    return Array.from(new Set([...fromField, ...fromPrices]));
  }, [selectedTrip]);

  const cardStyle = {
    background: '#fff',
    border: '1.5px solid #e2eaed',
    borderRadius: 16,
    padding: 16,
    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
  };

  const labelStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: 5,
    fontSize: 12,
    fontWeight: 600,
    color: '#334155',
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
    gap: 12,
  };

  return (
    <form
      onSubmit={onSubmit}
      style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 920, margin: '0 auto', width: '100%' }}
    >
      {/* Top Action Bar */}
      <div style={{
        ...cardStyle,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap',
        padding: '12px 16px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            style={{
              background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 9,
              color: '#334155', fontSize: 13, fontWeight: 700, minHeight: 38, padding: '0 14px',
              display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', flexShrink: 0,
            }}
          >
            <ArrowLeft size={15} /> Kembali
          </button>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a', lineHeight: 1.3 }}>
              Edit Peserta: {form.full_name || participant?.full_name || '-'}
            </h2>
            {form.booking_ref && (
              <span style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>{form.booking_ref}</span>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0, borderRadius: 9,
            color: '#fff', fontSize: 13, fontWeight: 700, minHeight: 38, padding: '0 18px',
            display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(30,157,191,.25)', opacity: loading ? 0.65 : 1,
          }}
        >
          <Check size={15} />
          {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </div>

      {/* 1. Data Utama Peserta */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 700, color: '#0369a1', marginBottom: 12 }}>
          <User size={15} /> Data Utama Peserta
        </div>
        <div style={gridStyle}>
          <label style={labelStyle}>
            Nama Lengkap *
            <input
              type="text"
              required
              value={form.full_name || ''}
              onChange={e => setField('full_name', e.target.value)}
              placeholder="Sesuai KTP"
            />
          </label>
          <label style={labelStyle}>
            No. KTP / NIK
            <input
              type="text"
              inputMode="numeric"
              value={form.id_number || ''}
              onChange={e => setField('id_number', e.target.value)}
              placeholder="16 digit NIK"
            />
          </label>
          <label style={labelStyle}>
            No. WhatsApp / Telepon
            <input
              type="tel"
              inputMode="tel"
              value={form.phone || ''}
              onChange={e => setField('phone', e.target.value)}
              placeholder="08xx..."
            />
          </label>
          <label style={labelStyle}>
            Email
            <input
              type="email"
              inputMode="email"
              value={form.email || ''}
              onChange={e => setField('email', e.target.value)}
              placeholder="email@contoh.com"
            />
          </label>
          <label style={labelStyle}>
            Jenis Kelamin
            <select value={form.jenis_kelamin || ''} onChange={e => setField('jenis_kelamin', e.target.value)}>
              <option value="">-- Pilih --</option>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </label>
          <label style={labelStyle}>
            Kota Asal
            <input
              type="text"
              value={form.city || ''}
              onChange={e => setField('city', e.target.value)}
              placeholder="Contoh: Jakarta"
            />
          </label>
        </div>
      </div>

      {/* 2. Trip & Status Pembayaran */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 700, color: '#0369a1', marginBottom: 12 }}>
          <Compass size={15} /> Trip &amp; Pembayaran
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 10 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', marginBottom: 6 }}>Pilih Trip</div>
            <SearchableSelect
              value={form.trip_id || ''}
              onChange={val => setField('trip_id', val)}
              placeholder="-- Pilih Trip --"
              searchPlaceholder="Cari nama trip..."
              options={(trips || []).map(t => ({
                value: t.id,
                label: t.trip_name || 'Trip',
                sub: [t.start_date, t.trip_type].filter(Boolean).join(' · '),
              }))}
            />
          </div>

          <div style={gridStyle}>
            <label style={labelStyle}>
              Status Peserta
              <select
                value={form.participant_status || 'Isi formulir'}
                onChange={e => {
                  const st = e.target.value;
                  onChange(prev => ({
                    ...prev,
                    participant_status: st,
                    dp_amount: st === 'DP' && !prev.dp_amount ? '1000000' : prev.dp_amount,
                  }));
                }}
                style={{ fontWeight: 700 }}
              >
                {PARTICIPANT_STATUSES.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
                {form.participant_status && !PARTICIPANT_STATUSES.includes(form.participant_status) && (
                  <option value={form.participant_status}>{form.participant_status}</option>
                )}
              </select>
            </label>

            <label style={labelStyle}>
              Harga Paket (Rp)
              <input
                type="text"
                inputMode="numeric"
                value={formatRupiahInput(form.package_price)}
                onChange={e => setField('package_price', e.target.value.replace(/\D/g, ''))}
                placeholder="0"
                style={{ fontWeight: 700, color: BLUE }}
              />
            </label>

            {(form.participant_status === 'DP' || form.payment_preference === 'DP') && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>Nominal DP (Rp)</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[1000000, 1500000, 2000000].map(preset => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setField('dp_amount', String(preset))}
                        style={{
                          padding: '2px 7px', borderRadius: 999, fontSize: 10.5, fontWeight: 700, cursor: 'pointer',
                          border: Number(form.dp_amount) === preset ? '1px solid #0284c7' : '1px solid #cbd5e1',
                          background: Number(form.dp_amount) === preset ? '#e0f2fe' : '#fff',
                          color: Number(form.dp_amount) === preset ? '#0369a1' : '#475569',
                        }}
                      >
                        {(preset / 1000000).toLocaleString('id-ID')} jt
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatRupiahInput(form.dp_amount)}
                  onChange={e => setField('dp_amount', e.target.value.replace(/\D/g, ''))}
                  placeholder="Min. 1.000.000"
                  style={{ fontWeight: 700, color: '#ea580c' }}
                />
                {Number(form.dp_amount) > 0 && Number(form.dp_amount) < 1000000 ? (
                  <span style={{ fontSize: 11, color: '#dc2626', fontWeight: 600 }}>Minimal DP Rp 1.000.000</span>
                ) : Number(form.package_price) > 0 && Number(form.dp_amount) > 0 ? (
                  <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>
                    Sisa Pelunasan: Rp {Math.max(0, Number(form.package_price) - Number(form.dp_amount)).toLocaleString('id-ID')}
                  </span>
                ) : (
                  <span style={{ fontSize: 11, color: '#64748b' }}>Minimal DP Rp 1.000.000/orang</span>
                )}
              </div>
            )}

            <label style={labelStyle}>
              Meeting Point (MEPO)
              {mepoOptions.length > 0 ? (
                <select value={form.meeting_point || ''} onChange={e => setField('meeting_point', e.target.value)}>
                  <option value="">-- Pilih MEPO --</option>
                  {mepoOptions.map(m => <option key={m} value={m}>{m}</option>)}
                  {form.meeting_point && !mepoOptions.includes(form.meeting_point) && (
                    <option value={form.meeting_point}>{form.meeting_point}</option>
                  )}
                </select>
              ) : (
                <input
                  type="text"
                  value={form.meeting_point || ''}
                  onChange={e => setField('meeting_point', e.target.value)}
                  placeholder="Contoh: Jakarta / Ambon"
                />
              )}
            </label>

            <label style={labelStyle}>
              Niat Bayar
              <select value={form.payment_preference || ''} onChange={e => setField('payment_preference', e.target.value)}>
                <option value="">-- Pilih --</option>
                <option value="Lunas">Lunas</option>
                <option value="DP">DP</option>
              </select>
            </label>

            <label style={labelStyle}>
              Nama Group / Rombongan
              <input
                type="text"
                value={form.group_name || ''}
                onChange={e => setField('group_name', e.target.value)}
                placeholder="Opsional"
              />
            </label>
          </div>

          {/* Add-On & Extend (Diving, Try Scuba, Pesawat, dll.) */}
          {(() => {
            let rawCharges = form.additional_charges || [];
            if (typeof rawCharges === 'string') {
              try { rawCharges = JSON.parse(rawCharges); } catch { rawCharges = []; }
            }
            const chargesList = Array.isArray(rawCharges) ? rawCharges : [];
            const updateCharges = (next) => setField('additional_charges', next);
            const presets = ['Diving', 'Try Scuba', 'Extend Penginapan (1 Malam)', 'Pesawat Add-On'];
            return (
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px dashed #e2e8f0', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: '#475569' }}>
                    Add-On &amp; Extend (Diving, Try Scuba, Penginapan, Pesawat)
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {presets.map(preset => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => updateCharges([...chargesList, { description: preset, name: preset, amount: 0 }])}
                        style={{
                          background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 999,
                          padding: '3px 9px', fontSize: 11, fontWeight: 600, color: '#334155', cursor: 'pointer',
                        }}
                      >
                        + {preset}
                      </button>
                    ))}
                  </div>
                </div>
                {chargesList.map((ch, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      type="text"
                      value={ch.description || ch.name || ''}
                      onChange={e => {
                        const next = chargesList.map((item, i) => (
                          i === idx ? { ...item, description: e.target.value, name: e.target.value } : item
                        ));
                        updateCharges(next);
                      }}
                      placeholder="Nama Add-On / Extend"
                      style={{ flex: 2, minWidth: 0 }}
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={ch.amount ? Number(ch.amount).toLocaleString('id-ID') : ''}
                      onChange={e => {
                        const amt = Number(e.target.value.replace(/\D/g, '') || 0);
                        const next = chargesList.map((item, i) => (i === idx ? { ...item, amount: amt } : item));
                        updateCharges(next);
                      }}
                      placeholder="Nominal Rp"
                      style={{ flex: 1, minWidth: 110, textAlign: 'right' }}
                    />
                    <button
                      type="button"
                      onClick={() => updateCharges(chargesList.filter((_, i) => i !== idx))}
                      style={{
                        padding: '6px 10px', background: '#fef2f2', border: '1px solid #fecaca',
                        borderRadius: 8, color: '#dc2626', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </div>

      {/* 3. Info Tambahan & Refund (Collapsible) */}
      <div style={cardStyle}>
        <button
          type="button"
          onClick={() => setShowExtra(v => !v)}
          style={{
            width: '100%', background: 'transparent', border: 0, padding: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 700, color: '#475569' }}>
            <Info size={15} /> Info Tambahan, Kesehatan &amp; Refund
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: '#0369a1' }}>
            {showExtra ? 'Tutup' : 'Tampilkan'} {showExtra ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </span>
        </button>

        {showExtra && (
          <div style={{ ...gridStyle, marginTop: 14, paddingTop: 14, borderTop: '1px dashed #e2e8f0' }}>
            <label style={labelStyle}>
              Nomer Fins (Kaki Bebek)
              <select value={form.fins_size || ''} onChange={e => setField('fins_size', e.target.value)}>
                <option value="">-- Pilih Ukuran Fins --</option>
                <option value="36-38">36 - 38</option>
                <option value="38-40">38 - 40</option>
                <option value="40-42">40 - 42</option>
                <option value="42-44">42 - 44</option>
                <option value="Bawa Sendiri">Bawa Sendiri / Tidak Perlu</option>
              </select>
            </label>
            <label style={labelStyle}>
              Keberangkatan Peserta
              <input type="text" value={form.departure_flight || ''} onChange={e => setField('departure_flight', e.target.value)} placeholder="Pesawat / jadwal tiba" />
            </label>
            <label style={labelStyle}>
              Kepulangan (Request / Add-On)
              <input type="text" value={form.return_flight || ''} onChange={e => setField('return_flight', e.target.value)} placeholder="Sesuai Trip / Lanjut Pesawat Add-On" />
            </label>
            <label style={labelStyle}>
              Riwayat Penyakit
              <input type="text" value={form.medical_history || ''} onChange={e => setField('medical_history', e.target.value)} placeholder="-" />
            </label>
            <label style={labelStyle}>
              Alergi Makanan
              <input type="text" value={form.alergi_makanan || ''} onChange={e => setField('alergi_makanan', e.target.value)} placeholder="-" />
            </label>
            <label style={labelStyle}>
              Instagram
              <input type="text" value={form.instagram || ''} onChange={e => setField('instagram', e.target.value)} placeholder="username" />
            </label>
            <label style={labelStyle}>
              Sumber Booking
              <input type="text" value={form.booking_source || ''} onChange={e => setField('booking_source', e.target.value)} placeholder="public_form / admin" />
            </label>
            <label style={labelStyle}>
              Kode Booking
              <input type="text" value={form.booking_ref || ''} onChange={e => setField('booking_ref', e.target.value)} />
            </label>
            <label style={labelStyle}>
              Bank Refund
              <input type="text" value={form.refund_bank || ''} onChange={e => setField('refund_bank', e.target.value)} placeholder="BCA / BRI / Mandiri..." />
            </label>
            <label style={labelStyle}>
              No. Rekening Refund
              <input type="text" value={form.refund_account || ''} onChange={e => setField('refund_account', e.target.value)} />
            </label>
            <label style={labelStyle}>
              Atas Nama Refund
              <input type="text" value={form.refund_name || ''} onChange={e => setField('refund_name', e.target.value)} />
            </label>
          </div>
        )}
      </div>
    </form>
  );
}
