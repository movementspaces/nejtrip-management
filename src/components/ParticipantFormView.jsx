import { useState } from 'react';
import { X, Plus, Trash2, Users, User } from 'lucide-react';

/**
 * Linear form for adding single or multiple participants (group)
 * Supports:
 * - Solo mode: Add one participant
 * - Group mode: Add multiple participants with shared group_id and optional group_name
 *   - Group mode: DP/status/deadline is set ONCE at group level (from registrant)
 *   - All group members automatically inherit the same dp_amount & participant_status
 */
export function ParticipantFormView({ trip: initialTrip, onSubmit, onClose, trips }) {
  const [selectedTrip, setSelectedTrip] = useState(initialTrip);
  const [isGroupMode, setIsGroupMode] = useState(false);
  const [groupName, setGroupName] = useState('');

  // Group-level shared fields
  const [groupStatus, setGroupStatus] = useState('Isi formulir');
  const [groupDpAmount, setGroupDpAmount] = useState('');
  const [groupDeadline, setGroupDeadline] = useState('');
  const [groupMeetingPoint, setGroupMeetingPoint] = useState('');

  const [registrantIndex, setRegistrantIndex] = useState(0);

  const [participants, setParticipants] = useState([createEmptyParticipant()]);

  function createEmptyParticipant() {
    return {
      full_name: '',
      id_number: '',
      phone: '',
      email: '',
      city: '',
      jenis_kelamin: '',
      alergi_makanan: '',
      package_price: selectedTrip?.package_price || '',
      meeting_point: '',
      participant_status: 'Isi formulir',
      dp_amount: '',
      payment_deadline: '',
      wa_group_joined: false,
      additional_charges: []
    };
  }

  function addParticipant() {
    setParticipants([...participants, createEmptyParticipant()]);
  }

  function removeParticipant(index) {
    if (participants.length > 1) {
      setParticipants(participants.filter((_, i) => i !== index));
      if (registrantIndex === index) {
        setRegistrantIndex(0);
      } else if (registrantIndex > index) {
        setRegistrantIndex(registrantIndex - 1);
      }
    }
  }

  function updateParticipant(index, field, value) {
    const updated = [...participants];
    updated[index] = { ...updated[index], [field]: value };
    setParticipants(updated);
  }

  function formatRupiah(val) {
    const n = Number(String(val).replace(/\D/g, '')) || 0;
    return n === 0 ? '' : n.toLocaleString('id-ID');
  }

  function parseRupiah(str) {
    return Number(String(str).replace(/\D/g, '')) || 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    
    // Validate trip selected
    if (!selectedTrip) {
      alert('Pilih trip terlebih dahulu');
      return;
    }
    
    // Validate at least one participant has a name
    if (!participants.some(p => p.full_name.trim())) {
      alert('Minimal satu peserta harus memiliki nama');
      return;
    }

    // Filter out empty participants
    const validParticipants = participants.filter(p => p.full_name.trim());

    // Generate group_id if group mode
    const group_id = isGroupMode ? crypto.randomUUID() : null;

    let finalParticipants;

    if (isGroupMode) {
      // ── Mode GRUP: DP/status/deadline/mepo dari pendaftar, diterapkan ke semua peserta ──
      const sharedDp = parseRupiah(groupDpAmount);
      finalParticipants = validParticipants.map((p, idx) => ({
        ...p,
        group_id,
        group_name: groupName.trim() || null,
        email: p.email.trim() || null,
        phone: p.phone.trim() || null,
        participant_status: groupStatus,
        dp_amount: sharedDp,
        payment_deadline: groupDeadline || null,
        meeting_point: groupMeetingPoint || p.meeting_point,
        // Harga paket: gunakan nilai yang diisi admin, fallback ke harga trip
        package_price: parseRupiah(p.package_price) || selectedTrip?.package_price || 0,
        additional_charges: p.additional_charges || [],
        is_registrant: idx === registrantIndex,
      }));
    } else {
      // ── Mode SOLO: seperti biasa ──
      finalParticipants = validParticipants.map(p => ({
        ...p,
        group_id: null,
        group_name: null,
        // Harga paket: gunakan nilai yang diisi admin, fallback ke harga trip
        package_price: parseRupiah(p.package_price) || selectedTrip?.package_price || 0,
        dp_amount: parseRupiah(p.dp_amount),
      }));
    }

    const registrantData = isGroupMode && participants[registrantIndex] ? participants[registrantIndex] : participants[0];

    const data = {
      trip_id: selectedTrip.id,
      is_group: isGroupMode,
      group_id,
      group_name: isGroupMode ? groupName.trim() || null : null,
      registrant_email: registrantData?.email?.trim() || null,
      participants: finalParticipants,
    };

    onSubmit(data);
  }

  const s = {
    header: {
      padding: '24px 32px 20px', borderBottom: '1px solid #f3f4f6',
      background: '#fff', position: 'relative', flexShrink: 0,
    },
    body: {
      flex: 1, overflowY: 'auto', padding: '24px 32px',
    },
    modeToggle: {
      display: 'flex',
      gap: '12px',
      marginBottom: '24px',
      padding: '4px',
      backgroundColor: '#f3f4f6',
      borderRadius: '8px'
    },
    modeBtn: (active) => ({
      flex: 1,
      padding: '12px 16px',
      border: 'none',
      backgroundColor: active ? 'white' : 'transparent',
      color: active ? '#e67822' : '#6b7280',
      fontWeight: active ? '500' : '400',
      borderRadius: '6px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      transition: 'all 0.2s',
      boxShadow: active ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
    }),
    section: {
      marginBottom: '24px'
    },
    sectionTitle: {
      fontSize: '16px',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    label: {
      display: 'block',
      fontSize: '13px',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '6px'
    },
    input: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      outline: 'none',
      transition: 'border-color 0.2s',
      boxSizing: 'border-box',
    },
    select: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      outline: 'none',
      backgroundColor: 'white',
      cursor: 'pointer'
    },
    checkbox: {
      width: '18px',
      height: '18px',
      cursor: 'pointer'
    },
    checkboxLabel: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      color: '#374151',
      cursor: 'pointer'
    },
    participantCard: {
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      padding: '20px',
      marginBottom: '16px',
      position: 'relative',
      backgroundColor: '#fafafa'
    },
    participantHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '16px'
    },
    participantNumber: {
      fontSize: '15px',
      fontWeight: '500',
      color: '#e67822'
    },
    removeBtn: {
      padding: '6px',
      border: 'none',
      background: 'none',
      cursor: 'pointer',
      color: '#ef4444',
      borderRadius: '4px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px'
    },
    grid3: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr',
      gap: '16px'
    },
    addBtn: {
      width: '100%',
      padding: '12px',
      border: '2px dashed #d1d5db',
      backgroundColor: 'white',
      color: '#6b7280',
      fontWeight: '500',
      borderRadius: '8px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      transition: 'all 0.2s'
    },
    footer: {
      display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
      gap: '10px', padding: '14px 32px', borderTop: '1px solid #f3f4f6', flexShrink: 0,
      background: '#fff'
    },
    btnCancel: {
      background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: '9px',
      color: '#374151', cursor: 'pointer', fontWeight: '500', minHeight: '40px', padding: '0 16px',
    },
    btnCancelHover: { background: '#f9fafb' },
    btnSubmit: {
      background: `linear-gradient(135deg,#0ea5e9,#27b5d8)`,
      border: 0, borderRadius: '9px', boxShadow: `0 2px 8px rgba(2,132,199,0.2)`,
      color: '#fff', cursor: 'pointer', fontWeight: '600', minHeight: '40px', padding: '0 20px',
      transition: 'all .2s',
    },
    groupBox: {
      background: '#fff7ed',
      border: '1.5px solid #fcd9a0',
      borderRadius: '10px',
      padding: '16px 18px',
      marginBottom: '20px',
    },
    groupBoxTitle: {
      fontSize: '13px',
      fontWeight: '700',
      color: '#92400e',
      marginBottom: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
    },
  };

  const mepoStr = selectedTrip?.meeting_point || '';
  const mepoOptions = mepoStr
    ? mepoStr.split(',').map(m => m.trim()).filter(Boolean)
    : [];

  return (
    <div className="w-full h-full flex flex-col pb-12">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="flex items-center justify-center w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
            type="button"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <h2 className="text-xl font-bold text-[#1c2434]">Tambah Peserta</h2>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col flex-1">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div style={s.header}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ backgroundColor: '#e0f2fe', color: '#0284c7', padding: '8px', borderRadius: '10px' }}>
                {isGroupMode ? <Users size={24} /> : <User size={24} />}
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                  Formulir {isGroupMode ? 'Grup' : 'Peserta'}
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
                  Pilih mode dan isi data dengan lengkap
                </p>
              </div>
            </div>
          </div>

          <div style={s.body}>
            {initialTrip ? (
              <div style={{ ...s.section, marginBottom: 16 }}>
                <label style={s.label}>Trip</label>
                <div style={{ padding: '10px 14px', background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', color: '#166534', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  ✅ {selectedTrip?.trip_name} — {selectedTrip?.trip_type}
                </div>
              </div>
            ) : (
              <div style={s.section}>
                <label style={s.label}>Pilih Trip *</label>
                <select style={s.select} value={selectedTrip?.id || ''} onChange={(e) => { const trip = trips.find(t => t.id === e.target.value); setSelectedTrip(trip); }} required>
                  <option value="">-- Pilih Trip --</option>
                  {trips.map(t => <option key={t.id} value={t.id}>{t.trip_name} - {t.trip_type}</option>)}
                </select>
              </div>
            )}

            <div style={s.modeToggle}>
              <button type="button" style={s.modeBtn(!isGroupMode)} onClick={() => { setIsGroupMode(false); setParticipants([createEmptyParticipant()]); }}>
                <User size={18} /> Solo
              </button>
              <button type="button" style={s.modeBtn(isGroupMode)} onClick={() => setIsGroupMode(true)}>
                <Users size={18} /> Group
              </button>
            </div>

            {isGroupMode && (
              <>
                <div style={s.section}>
                  <label style={s.label}>Nama Group (Opsional)</label>
                  <input type="text" style={s.input} placeholder="Contoh: Keluarga Budi" value={groupName} onChange={(e) => setGroupName(e.target.value)} />
                </div>
                <div style={s.groupBox}>
                  <p style={s.groupBoxTitle}>⚙️ Pengaturan Pembayaran Grup</p>
                  <div style={{ ...s.grid3, marginTop: 12 }}>
                    <div>
                      <label style={s.label}>Status Pembayaran</label>
                      <select style={s.select} value={groupStatus} onChange={(e) => setGroupStatus(e.target.value)}>
                        <option value="Isi formulir">Isi formulir</option><option value="DP">DP</option><option value="Lunas">Lunas</option>
                      </select>
                    </div>
                    <div>
                      <label style={s.label}>Nominal DP (per orang)</label>
                      <input type="text" style={s.input} placeholder="0" value={formatRupiah(groupDpAmount)} onChange={(e) => setGroupDpAmount(e.target.value)} />
                    </div>
                    <div>
                      <label style={s.label}>Deadline Bayar</label>
                      <input type="date" style={s.input} value={groupDeadline} onChange={(e) => setGroupDeadline(e.target.value)} />
                    </div>
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <label style={s.label}>Meeting Point</label>
                    <select style={s.select} value={groupMeetingPoint} onChange={(e) => setGroupMeetingPoint(e.target.value)}>
                      <option value="">Pilih meeting point</option>
                      {mepoOptions.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                </div>
              </>
            )}

            <div style={s.section}>
              <div style={s.sectionTitle}>
                <Users size={18} />
                {isGroupMode ? `Daftar Peserta (${participants.length} orang)` : 'Data Peserta'}
              </div>
              {participants.map((p, idx) => (
                <div key={idx} style={s.participantCard}>
                  <div style={s.participantHeader}>
                    <span style={s.participantNumber}>{isGroupMode ? `Peserta ${idx + 1}` : 'Peserta'}</span>
                    {isGroupMode && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', fontWeight: 600, color: registrantIndex === idx ? '#1e9dbf' : '#6b7280' }}>
                          <input type="radio" name="registrantRadio" checked={registrantIndex === idx} onChange={() => setRegistrantIndex(idx)} />
                          Jadikan Perwakilan
                        </label>
                        {participants.length > 1 && <button type="button" style={s.removeBtn} onClick={() => removeParticipant(idx)}><Trash2 size={16} /></button>}
                      </div>
                    )}
                  </div>
                  <div style={s.grid}>
                    <div>
                      <label style={s.label}>Nama Lengkap *</label>
                      <input type="text" style={s.input} value={p.full_name} onChange={(e) => updateParticipant(idx, 'full_name', e.target.value)} required />
                    </div>
                    <div>
                      <label style={s.label}>No. KTP</label>
                      <input type="text" style={s.input} value={p.id_number} onChange={(e) => updateParticipant(idx, 'id_number', e.target.value)} />
                    </div>
                    <div>
                      <label style={s.label}>Telepon</label>
                      <input type="tel" style={s.input} value={p.phone} onChange={(e) => updateParticipant(idx, 'phone', e.target.value)} />
                    </div>
                    <div>
                      <label style={s.label}>Email</label>
                      <input type="email" style={s.input} value={p.email} onChange={(e) => updateParticipant(idx, 'email', e.target.value)} />
                    </div>
                    <div>
                      <label style={s.label}>Kota</label>
                      <input type="text" style={s.input} value={p.city} onChange={(e) => updateParticipant(idx, 'city', e.target.value)} />
                    </div>
                    <div>
                      <label style={s.label}>Harga Paket</label>
                      <input type="text" style={s.input} value={formatRupiah(p.package_price)} onChange={(e) => updateParticipant(idx, 'package_price', e.target.value)} />
                    </div>
                    {!isGroupMode && (
                      <>
                        <div>
                          <label style={s.label}>Status Pembayaran</label>
                          <select style={s.select} value={p.participant_status} onChange={(e) => updateParticipant(idx, 'participant_status', e.target.value)}>
                            <option value="Isi formulir">Isi formulir</option><option value="DP">DP</option><option value="Lunas">Lunas</option>
                          </select>
                        </div>
                        <div>
                          <label style={s.label}>Nominal DP</label>
                          <input type="text" style={s.input} value={formatRupiah(p.dp_amount)} onChange={(e) => updateParticipant(idx, 'dp_amount', e.target.value)} />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
              {isGroupMode && <button type="button" style={s.addBtn} onClick={addParticipant}><Plus size={18} /> Tambah Peserta Lagi</button>}
            </div>
          </div>

          <div style={s.footer}>
            <button type="button" onClick={onClose} style={s.btnCancel} onMouseOver={e => Object.assign(e.currentTarget.style, s.btnCancelHover)} onMouseOut={e => Object.assign(e.currentTarget.style, s.btnCancel)}>
              Batal
            </button>
            <button type="submit" style={s.btnSubmit} onMouseOver={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(2,132,199,0.3)'} onMouseOut={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(2,132,199,0.2)'}>
              Simpan {isGroupMode ? 'Grup' : 'Data Peserta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
