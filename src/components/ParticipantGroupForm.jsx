import { useState } from 'react';
import { X, Plus, Trash2, Users, User } from 'lucide-react';

/**
 * Linear form for adding single or multiple participants (group)
 * Supports:
 * - Solo mode: Add one participant
 * - Group mode: Add multiple participants with shared group_id and optional group_name
 */
export default function ParticipantGroupForm({ trip: initialTrip, onSubmit, onCancel, trips }) {
  const [selectedTrip, setSelectedTrip] = useState(initialTrip);
  const [isGroupMode, setIsGroupMode] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [participants, setParticipants] = useState([createEmptyParticipant()]);

  function createEmptyParticipant() {
    return {
      full_name: '',
      id_number: '',
      phone: '',
      city: '',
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

    // Prepare data
    const data = {
      trip_id: selectedTrip.id,
      is_group: isGroupMode,
      group_id,
      group_name: isGroupMode ? groupName.trim() || null : null,
      participants: validParticipants.map(p => ({
        ...p,
        group_id,
        group_name: isGroupMode ? groupName.trim() || null : null,
        package_price: parseRupiah(p.package_price),
        dp_amount: parseRupiah(p.dp_amount)
      }))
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
      padding: '24px'
    },
    container: {
      backgroundColor: '#fff',
      borderRadius: '20px',
      width: '100%',
      maxWidth: '900px',
      maxHeight: '95vh',
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 24px 80px rgba(0,0,0,.2)',
      overflow: 'hidden'
    },
    header: {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '18px 24px', borderBottom: '1.5px solid #f3f4f6', flexShrink: 0,
    },
    title: { margin: 0, fontSize: '16px', fontWeight: '700', color: '#111827' },
    closeBtn: {
      background: '#f3f4f6', border: 0, borderRadius: '8px', color: '#6b7280',
      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
      width: '32px', height: '32px', transition: 'background .15s',
    },
    body: {
      flex: 1, overflowY: 'auto', padding: '20px 24px',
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
      fontWeight: active ? '600' : '500',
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
      fontWeight: '600',
      color: '#374151',
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    label: {
      display: 'block',
      fontSize: '13px',
      fontWeight: '600',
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
      transition: 'border-color 0.2s'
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
      fontWeight: '600',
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
    addBtn: {
      width: '100%',
      padding: '12px',
      border: '2px dashed #d1d5db',
      backgroundColor: 'white',
      color: '#6b7280',
      fontWeight: '600',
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
      gap: '10px', padding: '14px 24px 20px', borderTop: '1.5px solid #f3f4f6', flexShrink: 0,
    },
    btnCancel: {
      background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: '9px',
      color: '#374151', cursor: 'pointer', fontWeight: '600', minHeight: '40px', padding: '0 16px',
    },
    btnSubmit: {
      background: `linear-gradient(135deg,#0ea5e9,#27b5d8)`, // using standard BLUE gradient
      border: 0, borderRadius: '9px', boxShadow: `0 2px 8px rgba(30,157,191,.25)`,
      color: '#fff', cursor: 'pointer', fontWeight: '700', minHeight: '40px', padding: '0 20px',
      transition: 'opacity .15s',
    }
  };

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
            {/* Trip Selection */}
            <div style={s.section}>
              <label style={s.label}>Pilih Trip *</label>
              <select
                style={s.select}
                value={selectedTrip?.id || ''}
                onChange={(e) => {
                  const trip = trips.find(t => t.id === e.target.value);
                  setSelectedTrip(trip);
                  // Update package_price for all participants when trip changes
                  setParticipants(participants.map(p => ({
                    ...p,
                    package_price: trip?.package_price || ''
                  })));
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

            {/* Group Name (only if group mode) */}
            {isGroupMode && (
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
            )}

            {/* Participants */}
            <div style={s.section}>
              <div style={s.sectionTitle}>
                <Users size={18} />
                {isGroupMode ? `Peserta Group (${participants.length})` : 'Data Peserta'}
              </div>

              {participants.map((p, idx) => (
                <div key={idx} style={s.participantCard}>
                  <div style={s.participantHeader}>
                    <span style={s.participantNumber}>
                      {isGroupMode ? `Peserta ${idx + 1}` : 'Peserta'}
                    </span>
                    {isGroupMode && participants.length > 1 && (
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

                  <div style={s.grid}>
                    <div>
                      <label style={s.label}>Nama Lengkap *</label>
                      <input
                        type="text"
                        style={s.input}
                        placeholder="Nama lengkap"
                        value={p.full_name}
                        onChange={(e) => updateParticipant(idx, 'full_name', e.target.value)}
                        required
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

                    <div>
                      <label style={s.label}>Telepon</label>
                      <input
                        type="tel"
                        style={s.input}
                        placeholder="08xxx"
                        value={p.phone}
                        onChange={(e) => updateParticipant(idx, 'phone', e.target.value)}
                      />
                    </div>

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
                      <label style={s.label}>Harga Paket</label>
                      <input
                        type="text"
                        style={s.input}
                        placeholder="0"
                        value={formatRupiah(p.package_price)}
                        onChange={(e) => updateParticipant(idx, 'package_price', e.target.value)}
                      />
                    </div>

                    <div>
                      <label style={s.label}>Meeting Point</label>
                      <select
                        style={s.select}
                        value={p.meeting_point}
                        onChange={(e) => updateParticipant(idx, 'meeting_point', e.target.value)}
                      >
                        <option value="">Pilih meeting point</option>
                        <option value="Jakarta">Jakarta</option>
                        <option value="Surabaya">Surabaya</option>
                        <option value="Makassar">Makassar</option>
                        <option value="Bau-Bau">Bau-Bau</option>
                        <option value="Ambon">Ambon</option>
                        <option value="Banda">Banda</option>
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
