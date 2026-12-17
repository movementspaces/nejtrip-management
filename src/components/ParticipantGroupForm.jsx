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
export default function ParticipantGroupForm({ trip: initialTrip, onSubmit, onCancel, trips }) {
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
    overlay: {
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0,0,0,0.45)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50,
      padding: '16px',
      overflowY: 'auto'
    },
    container: {
      backgroundColor: '#fff',
      borderRadius: '16px',
      width: '100%',
      maxWidth: '900px',
      maxHeight: '95vh',
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 24px 80px rgba(0,0,0,.2)',
      overflow: 'hidden',
      margin: 'auto'
    },
    header: {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 16px', borderBottom: '1.5px solid #f3f4f6', flexShrink: 0,
    },
    title: { margin: 0, fontSize: '15px', fontWeight: '600', color: '#111827' },
    closeBtn: {
      background: '#f3f4f6', border: 0, borderRadius: '8px', color: '#6b7280',
      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
      width: '32px', height: '32px', transition: 'background .15s',
    },
    body: {
      flex: 1, overflowY: 'auto', padding: '16px',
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
      padding: '14px',
      marginBottom: '12px',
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
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
      gap: '12px'
    },
    grid2: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
      gap: '12px'
    },
    grid3: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))',
      gap: '12px'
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
      gap: '8px', padding: '12px 16px', borderTop: '1.5px solid #f3f4f6', flexShrink: 0,
      flexWrap: 'wrap',
    },
    btnCancel: {
      background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: '9px',
      color: '#374151', cursor: 'pointer', fontWeight: '500', minHeight: '40px', padding: '0 16px',
    },
    btnSubmit: {
      background: `linear-gradient(135deg,#0ea5e9,#27b5d8)`,
      border: 0, borderRadius: '9px', boxShadow: `0 2px 8px rgba(30,157,191,.25)`,
      color: '#fff', cursor: 'pointer', fontWeight: '600', minHeight: '40px', padding: '0 20px',
      transition: 'opacity .15s',
    },
    // Group registrant box
    groupBox: {
      background: '#fff7ed',
      border: '1.5px solid #fcd9a0',
      borderRadius: '8px',
      padding: '14px',
      marginBottom: '16px',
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

  // ── Derive MEPO options from selected trip ──
  const mepoStr = selectedTrip?.meeting_point || '';
  const mepoOptions = mepoStr
    ? mepoStr.split(',').map(m => m.trim()).filter(Boolean)
    : [];

  return (
    <div style={s.overlay} onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <form style={s.container} onSubmit={handleSubmit}>
        <div style={s.header}>
          <h2 style={s.title}>Tambah Peserta</h2>
          <button type="button" style={s.closeBtn} onClick={onCancel}>
            <X size={20} />
          </button>
        </div>

        <div style={s.body}>
            {/* Trip Selection — hanya tampil jika tidak ada trip yang sudah dipilih dari konteks */}
            {initialTrip ? (
              <div style={{ ...s.section, marginBottom: 16 }}>
                <label style={s.label}>Trip</label>
                <div style={{
                  padding: '10px 14px',
                  background: '#f0fdf4',
                  border: '1.5px solid #bbf7d0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#166534',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  ✅ {selectedTrip?.trip_name} — {selectedTrip?.trip_type}
                </div>
              </div>
            ) : (
              <div style={s.section}>
                <label style={s.label}>Pilih Trip *</label>
                <select
                  style={s.select}
                  value={selectedTrip?.id || ''}
                  onChange={(e) => {
                    const trip = trips.find(t => t.id === e.target.value);
                    setSelectedTrip(trip);
                  }}
                  required
                >
                  <option value="">-- Pilih Trip --</option>
                  {trips.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.trip_name} - {t.trip_type}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Mode Toggle */}
            <div style={s.modeToggle}>
              <button
                type="button"
                style={s.modeBtn(!isGroupMode)}
                onClick={() => {
                  setIsGroupMode(false);
                  setParticipants([createEmptyParticipant()]);
                }}
              >
                <User size={18} />
                Solo
              </button>
              <button
                type="button"
                style={s.modeBtn(isGroupMode)}
                onClick={() => setIsGroupMode(true)}
              >
                <Users size={18} />
                Group
              </button>
            </div>

            {/* ── GROUP MODE: Info Grup + Data Pendaftar ── */}
            {isGroupMode && (
              <>
                {/* Nama Grup */}
                <div style={s.section}>
                  <label style={s.label}>Nama Group (Opsional)</label>
                  <input
                    type="text"
                    style={s.input}
                    placeholder="Contoh: Keluarga Budi, Rombongan Jakarta"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                  />
                </div>

                {/* Kotak data pendaftar/perwakilan */}
                <div style={s.groupBox}>
                  <p style={s.groupBoxTitle}>
                    ⚙️ Pengaturan Pembayaran Grup
                  </p>
                  <p style={{ fontSize: 12, color: '#92400e', marginBottom: 14, marginTop: -4 }}>
                    Status dan Nominal DP berlaku untuk seluruh anggota grup. Email tagihan akan dikirim ke perwakilan grup (Pilih di daftar peserta bawah).
                  </p>

                  <div style={{ ...s.grid3, marginTop: 12 }}>
                    <div>
                      <label style={s.label}>Status Pembayaran</label>
                      <select
                        style={s.select}
                        value={groupStatus}
                        onChange={(e) => setGroupStatus(e.target.value)}
                      >
                        <option value="Isi formulir">Isi formulir</option>
                        <option value="DP">DP</option>
                        <option value="Lunas">Lunas</option>
                      </select>
                    </div>
                    <div>
                      <label style={s.label}>Nominal DP (per orang)</label>
                      <input
                        type="text"
                        style={s.input}
                        placeholder="0"
                        value={formatRupiah(groupDpAmount)}
                        onChange={(e) => setGroupDpAmount(e.target.value)}
                      />
                    </div>
                    <div>
                      <label style={s.label}>Deadline Bayar</label>
                      <input
                        type="date"
                        style={s.input}
                        value={groupDeadline}
                        onChange={(e) => setGroupDeadline(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: 12 }}>
                    <label style={s.label}>Meeting Point (semua peserta)</label>
                    <select
                      style={s.select}
                      value={groupMeetingPoint}
                      onChange={(e) => setGroupMeetingPoint(e.target.value)}
                    >
                      <option value="">Pilih meeting point</option>
                      {mepoOptions.length > 0
                        ? mepoOptions.map(m => <option key={m} value={m}>{m}</option>)
                        : [
                            'Jakarta','Surabaya','Makassar','Bau-Bau',
                            'Ambon','Ambon (Executive)','Ambon (VIP)','Ambon (Premium)','Banda Neira'
                          ].map(m => <option key={m} value={m}>{m}</option>)
                      }
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* Daftar Peserta */}
            <div style={s.section}>
              <div style={s.sectionTitle}>
                <Users size={18} />
                {isGroupMode ? `Daftar Peserta (${participants.length} orang)` : 'Data Peserta'}
              </div>

              {participants.map((p, idx) => (
                <div key={idx} style={s.participantCard}>
                  <div style={s.participantHeader}>
                    <span style={s.participantNumber}>
                      {isGroupMode ? `Peserta ${idx + 1}` : 'Peserta'}
                    </span>
                    {isGroupMode && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', fontWeight: 600, color: registrantIndex === idx ? '#1e9dbf' : '#6b7280' }}>
                          <input 
                            type="radio" 
                            name="registrantRadio" 
                            checked={registrantIndex === idx} 
                            onChange={() => setRegistrantIndex(idx)} 
                            style={{ margin: 0 }}
                          />
                          Jadikan Perwakilan
                        </label>
                        {participants.length > 1 && (
                          <button
                            type="button"
                            style={s.removeBtn}
                            onClick={() => removeParticipant(idx)}
                            title="Hapus peserta"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div style={s.grid}>
                    <div>
                      <label style={s.label}>Nama Lengkap *</label>
                      <input
                        type="text"
                        style={s.input}
                        placeholder="Nama lengkap"
                        value={p.full_name}
                        onChange={(e) => updateParticipant(idx, 'full_name', e.target.value)}
                        required={!isGroupMode || registrantIndex === idx}
                      />
                    </div>

                    <div>
                      <label style={s.label}>No. KTP</label>
                      <input
                        type="text"
                        style={s.input}
                        placeholder="Nomor KTP"
                        value={p.id_number}
                        onChange={(e) => updateParticipant(idx, 'id_number', e.target.value)}
                      />
                    </div>

                    {(!isGroupMode || registrantIndex === idx || true) && (
                      <>
                        <div>
                          <label style={s.label}>Telepon {isGroupMode && registrantIndex === idx ? '*' : ''}</label>
                          <input
                            type="tel"
                            style={s.input}
                            placeholder="08xxx"
                            value={p.phone}
                            onChange={(e) => updateParticipant(idx, 'phone', e.target.value)}
                            required={isGroupMode && registrantIndex === idx}
                          />
                        </div>
                        <div>
                          <label style={s.label}>Email {isGroupMode && registrantIndex === idx ? '*' : ''}</label>
                          <input
                            type="email"
                            style={s.input}
                            placeholder="email@contoh.com"
                            value={p.email}
                            onChange={(e) => updateParticipant(idx, 'email', e.target.value)}
                            required={isGroupMode && registrantIndex === idx}
                          />
                        </div>
                      </>
                    )}

                    <div>
                      <label style={s.label}>Kota</label>
                      <input
                        type="text"
                        style={s.input}
                        placeholder="Kota asal"
                        value={p.city}
                        onChange={(e) => updateParticipant(idx, 'city', e.target.value)}
                      />
                    </div>

                    <div>
                      <label style={s.label}>Jenis Kelamin</label>
                      <select
                        style={s.select}
                        value={p.jenis_kelamin}
                        onChange={(e) => updateParticipant(idx, 'jenis_kelamin', e.target.value)}
                      >
                        <option value="">-- Pilih --</option>
                        <option value="Laki-laki">Laki-laki</option>
                        <option value="Perempuan">Perempuan</option>
                      </select>
                    </div>

                    <div>
                      <label style={s.label}>Alergi Makanan</label>
                      <input
                        type="text"
                        style={s.input}
                        placeholder="Contoh: seafood, kacang (kosongkan jika tidak ada)"
                        value={p.alergi_makanan}
                        onChange={(e) => updateParticipant(idx, 'alergi_makanan', e.target.value)}
                      />
                    </div>

                    <div>
                      <label style={s.label}>Harga Paket</label>
                      <input
                        type="text"
                        style={s.input}
                        placeholder="0"
                        value={formatRupiah(p.package_price)}
                        onChange={(e) => updateParticipant(idx, 'package_price', e.target.value)}
                      />
                      {selectedTrip?.package_price && parseRupiah(p.package_price) !== selectedTrip.package_price && (
                        <p style={{ fontSize: 11, color: '#f59e0b', margin: '4px 0 0', fontWeight: 500 }}>
                          ⚠️ Berbeda dari harga trip (Rp {formatRupiah(selectedTrip.package_price)})
                        </p>
                      )}
                    </div>


                    {!isGroupMode && (
                      <>
                        <div>
                          <label style={s.label}>Meeting Point</label>
                          <select
                            style={s.select}
                            value={p.meeting_point}
                            onChange={(e) => updateParticipant(idx, 'meeting_point', e.target.value)}
                          >
                            <option value="">Pilih meeting point</option>
                            {mepoOptions.length > 0
                              ? mepoOptions.map(m => <option key={m} value={m}>{m}</option>)
                              : [
                                  'Jakarta','Surabaya','Makassar','Bau-Bau',
                                  'Ambon','Ambon (Executive)','Ambon (VIP)','Ambon (Premium)','Banda Neira'
                                ].map(m => <option key={m} value={m}>{m}</option>)
                            }
                          </select>
                        </div>

                        <div>
                          <label style={s.label}>Status Pembayaran</label>
                          <select
                            style={s.select}
                            value={p.participant_status}
                            onChange={(e) => updateParticipant(idx, 'participant_status', e.target.value)}
                          >
                            <option value="Isi formulir">Isi formulir</option>
                            <option value="DP">DP</option>
                            <option value="Lunas">Lunas</option>
                          </select>
                        </div>

                        <div>
                          <label style={s.label}>Nominal DP</label>
                          <input
                            type="text"
                            style={s.input}
                            placeholder="0"
                            value={formatRupiah(p.dp_amount)}
                            onChange={(e) => updateParticipant(idx, 'dp_amount', e.target.value)}
                          />
                        </div>

                        <div>
                          <label style={s.label}>Deadline Bayar</label>
                          <input
                            type="date"
                            style={s.input}
                            value={p.payment_deadline}
                            onChange={(e) => updateParticipant(idx, 'payment_deadline', e.target.value)}
                          />
                        </div>
                      </>
                    )}

                    <div>
                      <label style={s.checkboxLabel}>
                        <input
                          type="checkbox"
                          style={s.checkbox}
                          checked={p.wa_group_joined}
                          onChange={(e) => updateParticipant(idx, 'wa_group_joined', e.target.checked)}
                        />
                        Sudah masuk grup WA
                      </label>
                    </div>
                  </div>
                </div>
              ))}

              {isGroupMode && (
                <button
                  type="button"
                  style={s.addBtn}
                  onClick={addParticipant}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#e67822';
                    e.currentTarget.style.color = '#e67822';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#d1d5db';
                    e.currentTarget.style.color = '#6b7280';
                  }}
                >
                  <Plus size={18} />
                  Tambah Peserta Lagi
                </button>
              )}
            </div>
          </div>

          <div style={s.footer}>
            <button type="button" style={s.btnCancel} onClick={onCancel}>
              Batal
            </button>
            <button type="submit" style={s.btnSubmit}>
              Simpan {isGroupMode && participants.length > 1 ? `${participants.length} Peserta` : ''}
            </button>
          </div>
        </form>
    </div>
  );
}
