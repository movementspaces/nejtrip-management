import { useState, useRef, useEffect } from 'react';
import { X, Plus, Trash2, Users, User, CheckCircle2, Settings, ArrowLeft, Search, ChevronDown } from 'lucide-react';

/**
 * Linear form for adding single or multiple participants (group)
 * Supports:
 * - Solo mode: Add one participant
 * - Group mode: Add multiple participants with shared group_id and optional group_name
 *   - Group mode: DP/status/deadline is set ONCE at group level (from registrant)
 *   - All group members automatically inherit the same dp_amount & participant_status
 */
export function ParticipantFormView({ trip: initialTrip, onSubmit, onClose, trips = [] }) {
  const [selectedTrip, setSelectedTrip] = useState(initialTrip);
  const [tripDropdownOpen, setTripDropdownOpen] = useState(false);
  const [tripSearch, setTripSearch] = useState('');
  const tripDropdownRef = useRef(null);
  const [isGroupMode, setIsGroupMode] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (tripDropdownRef.current && !tripDropdownRef.current.contains(e.target)) {
        setTripDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredTrips = (trips || []).filter(t => {
    if (!tripSearch.trim()) return true;
    const q = tripSearch.toLowerCase();
    return (
      (t.trip_name || '').toLowerCase().includes(q) ||
      (t.trip_code || '').toLowerCase().includes(q) ||
      (t.trip_type || '').toLowerCase().includes(q) ||
      (t.trip_category || '').toLowerCase().includes(q) ||
      (t.duration || '').toLowerCase().includes(q)
    );
  });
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
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
      gap: '14px'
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
    <div className="w-full max-w-4xl mx-auto flex flex-col pb-8">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex items-center justify-center w-9 h-9 rounded-lg bg-white border border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors shadow-sm"
            type="button"
            aria-label="Kembali"
          >
            <ArrowLeft size={18} />
          </button>
          <h2 className="text-lg sm:text-xl font-bold text-[#1c2434]">Tambah Peserta</h2>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="px-4 py-4 sm:px-7 sm:py-5 border-b border-gray-100 bg-white">
            <div className="flex items-center gap-3">
              <div className="bg-sky-50 text-sky-600 p-2.5 rounded-xl border border-sky-100 shrink-0">
                {isGroupMode ? <Users size={22} /> : <User size={22} />}
              </div>
              <div>
                <h2 className="m-0 text-base sm:text-lg font-bold text-slate-900">
                  Formulir {isGroupMode ? 'Grup' : 'Peserta'}
                </h2>
                <p className="mt-0.5 mb-0 text-xs sm:text-sm text-slate-500">
                  Pilih mode dan isi data dengan lengkap
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-7 space-y-5">
            {initialTrip ? (
              <div>
                <label style={s.label}>Trip Terpilih</label>
                <div className="px-3.5 py-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-sm font-semibold text-emerald-800 flex items-center gap-2.5">
                  <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                  <span className="min-w-0">{selectedTrip?.trip_name}{selectedTrip?.trip_type ? ` — ${selectedTrip.trip_type}` : ''}</span>
                </div>
              </div>
            ) : (
              <div ref={tripDropdownRef} className="relative">
                <label style={s.label}>Pilih Trip *</label>
                <button
                  type="button"
                  onClick={() => setTripDropdownOpen(o => !o)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 bg-white border rounded-lg text-left text-sm transition-colors ${
                    tripDropdownOpen ? 'border-sky-500 ring-2 ring-sky-100' : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <span className={`truncate ${selectedTrip ? 'text-gray-900 font-semibold' : 'text-gray-400'}`}>
                    {selectedTrip
                      ? `${selectedTrip.trip_name}${selectedTrip.trip_type ? ` — ${selectedTrip.trip_type}` : ''}`
                      : '-- Pilih atau cari trip --'}
                  </span>
                  <ChevronDown size={16} className={`text-gray-400 shrink-0 transition-transform ${tripDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {tripDropdownOpen && (
                  <div className="absolute left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
                    <div className="p-2 border-b border-gray-100 bg-gray-50/70">
                      <div className="relative">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        <input
                          type="search"
                          autoFocus
                          value={tripSearch}
                          onChange={(e) => setTripSearch(e.target.value)}
                          placeholder="Cari nama trip, kode, transport, durasi..."
                          className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-sky-500"
                        />
                      </div>
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-gray-100">
                      {filteredTrips.length === 0 ? (
                        <div className="px-4 py-6 text-center text-xs sm:text-sm text-gray-400">
                          Trip tidak ditemukan
                        </div>
                      ) : (
                        filteredTrips.map(t => {
                          const isSel = selectedTrip?.id === t.id;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => {
                                setSelectedTrip(t);
                                setTripDropdownOpen(false);
                                setTripSearch('');
                              }}
                              className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                                isSel ? 'bg-sky-50 text-sky-900' : 'hover:bg-gray-50 text-gray-800'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-sm font-semibold truncate">{t.trip_name || 'Unnamed Trip'}</div>
                                <div className="text-xs text-gray-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                                  {t.trip_code && <span>{t.trip_code}</span>}
                                  {t.trip_type && <span>· {t.trip_type}</span>}
                                  {t.duration && <span>· {t.duration}</span>}
                                </div>
                              </div>
                              {isSel && <CheckCircle2 size={16} className="text-sky-600 shrink-0" />}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
              <button
                type="button"
                style={s.modeBtn(!isGroupMode)}
                onClick={() => { setIsGroupMode(false); setParticipants([createEmptyParticipant()]); }}
              >
                <User size={16} /> Solo
              </button>
              <button
                type="button"
                style={s.modeBtn(isGroupMode)}
                onClick={() => setIsGroupMode(true)}
              >
                <Users size={16} /> Group
              </button>
            </div>

            {isGroupMode && (
              <div className="space-y-4">
                <div>
                  <label style={s.label}>Nama Group (Opsional)</label>
                  <input type="text" style={s.input} placeholder="Contoh: Keluarga Budi" value={groupName} onChange={(e) => setGroupName(e.target.value)} />
                </div>
                <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4">
                  <p className="text-xs sm:text-sm font-bold text-amber-900 mb-3 flex items-center gap-2">
                    <Settings size={15} className="text-amber-700 shrink-0" />
                    <span>Pengaturan Pembayaran Grup</span>
                  </p>
                  <div style={s.grid3}>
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
                  <div className="mt-3">
                    <label style={s.label}>Meeting Point</label>
                    <select style={s.select} value={groupMeetingPoint} onChange={(e) => setGroupMeetingPoint(e.target.value)}>
                      <option value="">Pilih meeting point</option>
                      {mepoOptions.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            )}

            <div>
              <div className="text-sm sm:text-base font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <Users size={18} className="text-sky-600" />
                <span>{isGroupMode ? `Daftar Peserta (${participants.length} orang)` : 'Data Peserta'}</span>
              </div>
              <div className="space-y-4">
                {participants.map((p, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-xl p-3.5 sm:p-5 bg-gray-50/60">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                      <span className="text-sm font-bold text-orange-600">
                        {isGroupMode ? `Peserta ${idx + 1}` : 'Peserta'}
                      </span>
                      {isGroupMode && (
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1.5 text-xs sm:text-sm cursor-pointer font-semibold" style={{ color: registrantIndex === idx ? '#1e9dbf' : '#6b7280' }}>
                            <input type="radio" name="registrantRadio" checked={registrantIndex === idx} onChange={() => setRegistrantIndex(idx)} />
                            <span>Jadikan Perwakilan</span>
                          </label>
                          {participants.length > 1 && (
                            <button type="button" style={s.removeBtn} onClick={() => removeParticipant(idx)} aria-label="Hapus peserta">
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    <div style={s.grid}>
                      <div>
                        <label style={s.label}>Nama Lengkap *</label>
                        <input type="text" style={s.input} placeholder="Sesuai KTP" value={p.full_name} onChange={(e) => updateParticipant(idx, 'full_name', e.target.value)} required />
                      </div>
                      <div>
                        <label style={s.label}>No. KTP</label>
                        <input type="text" inputMode="numeric" style={s.input} placeholder="16 digit NIK" value={p.id_number} onChange={(e) => updateParticipant(idx, 'id_number', e.target.value)} />
                      </div>
                      <div>
                        <label style={s.label}>Telepon</label>
                        <input type="tel" inputMode="tel" style={s.input} placeholder="08xx-xxxx-xxxx" value={p.phone} onChange={(e) => updateParticipant(idx, 'phone', e.target.value)} />
                      </div>
                      <div>
                        <label style={s.label}>Email</label>
                        <input type="email" inputMode="email" style={s.input} placeholder="email@contoh.com" value={p.email} onChange={(e) => updateParticipant(idx, 'email', e.target.value)} />
                      </div>
                      <div>
                        <label style={s.label}>Kota</label>
                        <input type="text" style={s.input} placeholder="Contoh: Jakarta" value={p.city} onChange={(e) => updateParticipant(idx, 'city', e.target.value)} />
                      </div>
                      <div>
                        <label style={s.label}>Harga Paket</label>
                        <input type="text" inputMode="numeric" style={s.input} value={formatRupiah(p.package_price)} onChange={(e) => updateParticipant(idx, 'package_price', e.target.value)} />
                      </div>
                      {!isGroupMode && (
                        <>
                          <div>
                            <label style={s.label}>Status Pembayaran</label>
                            <select
                              style={s.select}
                              value={p.participant_status}
                              onChange={(e) => {
                                const st = e.target.value;
                                updateParticipant(idx, 'participant_status', st);
                                if (st === 'DP' && !p.dp_amount) {
                                  updateParticipant(idx, 'dp_amount', '1000000');
                                }
                              }}
                            >
                              <option value="Isi formulir">Isi formulir</option><option value="DP">DP</option><option value="Lunas">Lunas</option>
                            </select>
                          </div>
                          <div>
                            <label style={s.label}>Nominal DP (Min. 1 jt)</label>
                            <input type="text" inputMode="numeric" style={s.input} placeholder="Min. 1.000.000" value={formatRupiah(p.dp_amount)} onChange={(e) => updateParticipant(idx, 'dp_amount', e.target.value)} />
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {isGroupMode && (
                <button type="button" style={{ ...s.addBtn, marginTop: 12 }} onClick={addParticipant}>
                  <Plus size={18} /> Tambah Peserta Lagi
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 px-4 py-3.5 sm:px-7 sm:py-4 border-t border-gray-100 bg-gray-50/50">
            <button type="button" onClick={onClose} style={s.btnCancel} className="flex-1 sm:flex-none">
              Batal
            </button>
            <button type="submit" style={s.btnSubmit} className="flex-[2] sm:flex-none">
              Simpan {isGroupMode ? 'Grup' : 'Data Peserta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
