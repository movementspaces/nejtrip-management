import React, { useState, useEffect, useMemo } from 'react';
import {
  X, Printer, Plus, Trash2, Users, BedDouble, ArrowLeft,
  Check, UserPlus, Utensils, Anchor, AlertTriangle, Copy, ChevronRight, ChevronLeft,
} from 'lucide-react';
import { parseNotesToDays } from './ItineraryBoard.jsx';
import { formatMessageItineraryUpdate } from '../utils.js';
import { SearchableSelect } from './SearchableSelect.jsx';

const MONTH_NAMES = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const DAY_NAMES = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];

function fmtFullDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return dateStr;
  return `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

function addDaysStr(dateStr, offset) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + offset);
  return `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function splitNames(str) {
  return String(str || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
}

function normalizeRoom(rm) {
  const guestList = Array.isArray(rm?.guestList)
    ? rm.guestList.filter(Boolean)
    : splitNames(rm?.guests);
  return {
    hotel: rm?.hotel || '',
    roomNo: rm?.roomNo || '',
    guestList,
    guests: guestList.join(', '),
    count: rm?.count !== undefined && rm?.count !== '' ? String(rm.count) : (guestList.length > 0 ? String(guestList.length) : ''),
    pic: rm?.pic || '',
  };
}

export function RundownExportModal({ isOpen, trip, itineraries = [], participants = [], employees = [], onClose }) {
  const storageKey = trip ? `nejtrip_rundown_meta_${trip.id}` : '';
  const tripParticipants = useMemo(
    () => (participants || []).filter(p => p.trip_id === trip?.id),
    [participants, trip?.id]
  );
  const allergyList = useMemo(
    () => tripParticipants.filter(p => {
      const a = String(p.alergi_makanan || '').trim();
      return a && a !== '-' && a.toLowerCase() !== 'tidak ada' && a.toLowerCase() !== 'none';
    }),
    [tripParticipants]
  );

  const existingNotes = (itineraries || []).map(it => it.notes).filter(Boolean).join('\n\n');
  const days = useMemo(() => parseNotesToDays(existingNotes, trip?.duration), [existingNotes, trip?.duration]);

  const [meta, setMeta] = useState({
    tourLeader: '',
    fieldTeam: '',
    arrivalNote: '',
    departureNote: '',
    teamMembers: [{ name: '', role: 'Tour Leader (Pemegang Keputusan Lapangan)' }],
    rooms: [normalizeRoom({})],
    mealPeriod: '',
    mealPics: [],
    dayLogistics: {}, // { [dayIdx]: { boat, lunchGuest, lunchGuide, dinnerGuest, dinnerGuide } }
  });
  const [activeRoomIdx, setActiveRoomIdx] = useState(0);
  const [manualGuestDrafts, setManualGuestDrafts] = useState({});
  const [manualTlMode, setManualTlMode] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);
  const [activeTab, setActiveTab] = useState('tim'); // 'tim' | 'kamar' | 'harian' | 'all'
  const [activeDayIdx, setActiveDayIdx] = useState(0);

  useEffect(() => {
    if (!isOpen || !trip) return;
    setActiveRoomIdx(0);
    setManualGuestDrafts({});
    setCopiedWa(false);
    const defaultMeta = {
      tourLeader: '',
      fieldTeam: '',
      arrivalNote: trip.start_date ? `${fmtFullDate(trip.start_date)} – Pelabuhan Banda Neira, 09.00` : '',
      departureNote: trip.end_date ? `${fmtFullDate(trip.end_date)} – Menuju pelabuhan 09.00, kapal berangkat 11.00` : '',
      teamMembers: [{ name: '', role: 'Tour Leader (Pemegang Keputusan Lapangan)' }],
      rooms: [normalizeRoom({})],
      mealPeriod: trip.start_date ? `${fmtFullDate(trip.start_date)}` : '',
      mealPics: [],
      dayLogistics: {},
    };

    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        const normalizedRooms = Array.isArray(parsed.rooms) && parsed.rooms.length > 0
          ? parsed.rooms.map(normalizeRoom)
          : defaultMeta.rooms;
        setMeta({
          ...defaultMeta,
          ...parsed,
          rooms: normalizedRooms,
          teamMembers: Array.isArray(parsed.teamMembers) && parsed.teamMembers.length > 0
            ? parsed.teamMembers
            : defaultMeta.teamMembers,
          dayLogistics: parsed.dayLogistics || {},
        });
        const isSavedTlInEmployees = (employees || []).some(e => e.full_name === parsed.tourLeader);
        setManualTlMode(Boolean(parsed.tourLeader && !isSavedTlInEmployees));
      } else {
        setMeta(defaultMeta);
        setManualTlMode(false);
      }
    } catch (e) {
      setMeta(defaultMeta);
      setManualTlMode(false);
    }
  }, [isOpen, trip?.id]);

  useEffect(() => {
    if (!isOpen || !storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(meta));
    } catch (e) {}
  }, [meta, isOpen, storageKey]);

  const guestRoomMap = useMemo(() => {
    const map = {};
    (meta.rooms || []).forEach((rm, idx) => {
      const label = rm.roomNo ? `Kamar ${rm.roomNo}` : (rm.hotel || `Kamar ${idx + 1}`);
      (rm.guestList || []).forEach(name => {
        const key = (name || '').trim().toLowerCase();
        if (key) map[key] = { idx, label };
      });
    });
    return map;
  }, [meta.rooms]);

  const unassignedCount = useMemo(
    () => tripParticipants.filter(p => !guestRoomMap[(p.full_name || '').trim().toLowerCase()]).length,
    [tripParticipants, guestRoomMap]
  );

  // Auto-calculate PIC Makan summary grouped by PIC + Hotel from rooms
  const autoMealPics = useMemo(() => {
    const byPic = {};
    (meta.rooms || []).forEach(rm => {
      const pic = (rm.pic || '').trim() || 'Belum ditentukan';
      const hotel = (rm.hotel || '').trim() || 'Penginapan';
      const cnt = Number(rm.count) || (rm.guestList ? rm.guestList.length : 0);
      if (!rm.hotel && cnt === 0) return;
      if (!byPic[pic]) byPic[pic] = { hotels: new Set(), total: 0 };
      byPic[pic].hotels.add(hotel);
      byPic[pic].total += cnt;
    });
    return Object.entries(byPic).map(([pic, info]) => ({
      pic,
      note: `${Array.from(info.hotels).join(' & ')} (${info.total} Tamu)`,
    }));
  }, [meta.rooms]);

  if (!isOpen || !trip) return null;

  const periodStr = trip.start_date && trip.end_date
    ? `${fmtFullDate(trip.start_date)} – ${fmtFullDate(trip.end_date)}${trip.duration ? ` (${trip.duration})` : ''}`
    : (trip.duration || '-');

  const fieldTeamList = splitNames(meta.fieldTeam);
  const teamCount = (meta.teamMembers || []).filter(t => (t.name || '').trim()).length;

  const handleSelectTourLeader = (value) => {
    if (value === '__manual__') {
      setManualTlMode(true);
      setMeta(m => ({ ...m, tourLeader: '' }));
      return;
    }
    setManualTlMode(false);
    setMeta(m => {
      const nextMembers = [...(m.teamMembers || [])];
      if (nextMembers.length === 0) {
        nextMembers.push({ name: value, role: 'Tour Leader (Pemegang Keputusan Lapangan)' });
      } else if (
        !nextMembers[0].name ||
        nextMembers[0].name === m.tourLeader ||
        (nextMembers[0].role || '').toLowerCase().includes('tour leader')
      ) {
        nextMembers[0] = {
          ...nextMembers[0],
          name: value,
          role: nextMembers[0].role || 'Tour Leader (Pemegang Keputusan Lapangan)',
        };
      }
      return { ...m, tourLeader: value, teamMembers: nextMembers };
    });
  };

  const handleToggleFieldEmployee = (emp) => {
    const name = emp.full_name;
    if (!name) return;
    const exists = fieldTeamList.includes(name);
    const nextFieldList = exists
      ? fieldTeamList.filter(n => n !== name)
      : [...fieldTeamList, name];

    setMeta(m => {
      let nextMembers = [...(m.teamMembers || [])];
      if (!exists) {
        if (!nextMembers.some(tm => tm.name === name)) {
          nextMembers.push({ name, role: emp.position || 'Tim Lapangan' });
        }
      } else if (name !== m.tourLeader) {
        nextMembers = nextMembers.filter(tm => tm.name !== name);
        if (nextMembers.length === 0) {
          nextMembers = [{ name: m.tourLeader || '', role: 'Tour Leader (Pemegang Keputusan Lapangan)' }];
        }
      }
      return { ...m, fieldTeam: nextFieldList.join(', '), teamMembers: nextMembers };
    });
  };

  const addGuestToRoom = (roomIdx, guestName) => {
    const clean = (guestName || '').trim();
    if (!clean) return;
    setMeta(m => ({
      ...m,
      rooms: (m.rooms || []).map((rm, idx) => {
        const filtered = (rm.guestList || []).filter(g => g !== clean);
        const nextList = idx === roomIdx ? [...filtered, clean] : filtered;
        return {
          ...rm,
          guestList: nextList,
          guests: nextList.join(', '),
          count: nextList.length > 0 ? String(nextList.length) : '',
        };
      }),
    }));
  };

  const removeGuestFromRoom = (roomIdx, guestName) => {
    setMeta(m => ({
      ...m,
      rooms: (m.rooms || []).map((rm, idx) => {
        if (idx !== roomIdx) return rm;
        const nextList = (rm.guestList || []).filter(g => g !== guestName);
        return {
          ...rm,
          guestList: nextList,
          guests: nextList.join(', '),
          count: nextList.length > 0 ? String(nextList.length) : '',
        };
      }),
    }));
  };

  const updateDayLog = (dayIdx, field, val) => {
    setMeta(m => ({
      ...m,
      dayLogistics: {
        ...(m.dayLogistics || {}),
        [dayIdx]: {
          ...((m.dayLogistics || {})[dayIdx] || {}),
          [field]: val,
        },
      },
    }));
  };

  const handleCopyWaParticipant = async () => {
    const encoded = formatMessageItineraryUpdate(trip, itineraries);
    const decoded = decodeURIComponent(encoded);
    try {
      await navigator.clipboard.writeText(decoded);
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2500);
    } catch (e) {
      alert('Gagal menyalin ke clipboard.');
    }
  };

  const handlePrintPdf = () => {
    const dayBlocksHtml = days.map((day, idx) => {
      const log = (meta.dayLogistics || {})[idx] || {};
      const dayDateStr = trip.start_date ? addDaysStr(trip.start_date, idx) : '';
      const heading = dayDateStr
        ? `${day.title || `Day ${idx + 1}`} – ${dayDateStr}`
        : (day.title || `Day ${idx + 1}`);

      const itemRows = (day.items || [])
        .filter(it => it.text || it.time)
        .map(it => `
          <tr>
            <td style="width:18%;white-space:nowrap;">${escapeHtml(it.time || '-')}</td>
            <td style="width:52%;">${escapeHtml(it.text || '-')}</td>
            <td style="width:30%;">${escapeHtml(it.team || '-')}</td>
          </tr>
        `).join('');

      const mealLogRows = [
        log.lunchGuest ? `<tr><td>11.00/11.30</td><td><b>Lunch Box Tamu (Siang)</b></td><td>${escapeHtml(log.lunchGuest)}</td></tr>` : '',
        log.lunchGuide ? `<tr><td>11.00/11.30</td><td><b>Lunch Box Guide (Siang)</b></td><td>${escapeHtml(log.lunchGuide)}</td></tr>` : '',
        log.dinnerGuest ? `<tr><td>19.30</td><td><b>Dinner Box Tamu (Malam)</b></td><td>${escapeHtml(log.dinnerGuest)}</td></tr>` : '',
        log.dinnerGuide ? `<tr><td>19.30</td><td><b>Dinner Guide (Malam)</b></td><td>${escapeHtml(log.dinnerGuide)}</td></tr>` : '',
        log.boat ? `<tr style="background:#e0f2fe;"><td></td><td><b>BOAT</b></td><td><b>${escapeHtml(log.boat)}</b></td></tr>` : '',
      ].filter(Boolean).join('');

      return `
        <h3 style="margin:14px 0 6px;font-size:13px;color:#0c4a6e;">${escapeHtml(heading)}</h3>
        <table>
          <thead><tr><th>Waktu</th><th>Kegiatan</th><th>Team / Keterangan</th></tr></thead>
          <tbody>${(itemRows + mealLogRows) || '<tr><td colspan="3" style="text-align:center;color:#94a3b8;">Belum ada kegiatan</td></tr>'}</tbody>
        </table>
      `;
    }).join('');

    const teamRows = (meta.teamMembers || [])
      .filter(t => t.name || t.role)
      .map(t => `<tr><td>${escapeHtml(t.name)}</td><td>${escapeHtml(t.role)}</td></tr>`).join('');

    const roomRows = (meta.rooms || [])
      .filter(r => r.hotel || r.guests || (r.guestList && r.guestList.length > 0))
      .map(r => {
        const guestStr = (r.guestList && r.guestList.length > 0) ? r.guestList.join(', ') : r.guests;
        const cnt = r.count || (r.guestList ? String(r.guestList.length) : '');
        return `<tr><td>${escapeHtml(r.hotel)}</td><td>${escapeHtml(r.roomNo)}</td><td>${escapeHtml(guestStr)}</td><td style="text-align:center;">${escapeHtml(cnt)}</td><td>${escapeHtml(r.pic)}</td></tr>`;
      }).join('');

    const effectiveMeals = (meta.mealPics && meta.mealPics.length > 0) ? meta.mealPics : autoMealPics;
    const mealRows = effectiveMeals
      .filter(m => m.pic || m.note)
      .map(m => `<tr><td>${escapeHtml(m.pic)}</td><td>${escapeHtml(m.note)}</td></tr>`).join('');

    const allergyHtml = allergyList.length > 0
      ? `<div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:8px 10px;border-radius:6px;margin-bottom:10px;font-size:11.5px;">
          <b>Catatan Alergi Tamu:</b> ${allergyList.map(p => `${escapeHtml(p.full_name)} (${escapeHtml(p.alergi_makanan)})`).join(', ')}
        </div>`
      : '';

    const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Rundown & Laporan Tour Leader - ${escapeHtml(trip.trip_name)}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; padding: 24px; font-size: 12px; line-height: 1.45; }
    h1 { font-size: 18px; margin: 0 0 4px; color: #0f172a; }
    .sub { font-size: 13px; font-weight: 700; color: #0369a1; margin-bottom: 6px; }
    .meta-note { font-size: 11px; color: #475569; margin-bottom: 16px; }
    h2 { font-size: 14px; margin: 18px 0 8px; padding-bottom: 4px; border-bottom: 2px solid #0284c7; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 11.5px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
    th { background: #f1f5f9; font-weight: 700; color: #1e293b; }
    ul, ol { margin: 6px 0 10px 18px; padding: 0; }
    li { margin-bottom: 4px; }
    .cash-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 12px; border-radius: 6px; margin-top: 8px; }
    @media print { body { padding: 10px; } h2 { page-break-after: avoid; } table { page-break-inside: auto; } tr { page-break-inside: avoid; } }
  </style>
</head>
<body>
  <h1>Rundown &amp; Laporan Tour Leader — ${escapeHtml(trip.trip_name)}</h1>
  <div class="sub">Nejtrip ${escapeHtml(trip.trip_category || 'Open Trip')} ${trip.trip_type ? `– ${escapeHtml(trip.trip_type)}` : ''} | ${escapeHtml(periodStr)}</div>
  <div class="meta-note">Disusun untuk: <b>${escapeHtml(meta.tourLeader || 'Tour Leader')}</b> &rarr; dilaporkan setelah selesai trip evaluasi</div>

  <h2>1. Ringkasan Trip</h2>
  <table>
    <tbody>
      <tr><th style="width:28%;">Nama Trip</th><td>${escapeHtml(trip.trip_name)} (${escapeHtml(trip.trip_code || '-')})</td></tr>
      <tr><th>Periode</th><td>${escapeHtml(periodStr)}</td></tr>
      <tr><th>Peserta</th><td>${tripParticipants.length} orang</td></tr>
      <tr><th>Tour Leader</th><td>${escapeHtml(meta.tourLeader || '-')} (pemegang keputusan lapangan)</td></tr>
      <tr><th>Tim Lapangan</th><td>${escapeHtml(meta.fieldTeam || '-')}</td></tr>
      <tr><th>Kedatangan</th><td>${escapeHtml(meta.arrivalNote || '-')}</td></tr>
      <tr><th>Kepulangan</th><td>${escapeHtml(meta.departureNote || '-')}</td></tr>
    </tbody>
  </table>
  ${allergyHtml}

  ${teamRows ? `
    <h2>2. Susunan Tim</h2>
    <table>
      <thead><tr><th style="width:30%;">Nama</th><th>Peran Utama</th></tr></thead>
      <tbody>${teamRows}</tbody>
    </table>
  ` : ''}

  ${roomRows ? `
    <h2>3. Penginapan &amp; Pembagian Kamar</h2>
    <table>
      <thead><tr><th>Penginapan</th><th>No. Kamar</th><th>Penghuni</th><th style="width:60px;">Jumlah</th><th>PIC / Status</th></tr></thead>
      <tbody>${roomRows}</tbody>
    </table>
  ` : ''}

  ${mealRows ? `
    <h2>4. PIC Makan ${meta.mealPeriod ? `(${escapeHtml(meta.mealPeriod)})` : ''}</h2>
    <table>
      <thead><tr><th style="width:30%;">PIC</th><th>Penginapan &amp; Jumlah Tamu</th></tr></thead>
      <tbody>${mealRows}</tbody>
    </table>
  ` : ''}

  <h2>5. Rundown per Hari</h2>
  ${dayBlocksHtml}

  <h2>6. Tugas Tour Leader (${escapeHtml(meta.tourLeader || 'Tour Leader')})</h2>
  <ul>
    <li>Mengoordinasikan dan mengawasi kinerja seluruh divisi selama trip.</li>
    <li>Memastikan seluruh program berjalan lancar sesuai itinerary.</li>
    <li>Memastikan konsumsi peserta dan guide terpenuhi.</li>
    <li>Mengawasi dan menjaga aset Nejtrip.</li>
    <li>Membuat laporan seluruh kegiatan open trip dari awal sampai akhir.</li>
    <li>Semua dilaporkan 1 pintu ke Founder, koordinasi langsung via chat.</li>
  </ul>

  <h2>7. Ketentuan untuk Seluruh Tim</h2>
  <ol>
    <li>Instruksi final bersumber dari Tour Leader (satu pintu), karena sudah dikoordinasikan dengan Founder.</li>
    <li>Perubahan jadwal atau tugas hanya atas persetujuan Tour Leader.</li>
    <li>Setiap kendala di lapangan dilaporkan segera ke Tour Leader, bukan diputuskan sendiri.</li>
    <li>Aset Nejtrip dijaga dan dilaporkan kondisinya setiap akhir hari.</li>
    <li>Tim hadir tepat waktu pada agenda wajib: makan malam Day 4 dan kepulangan Day 5.</li>
  </ol>

  <h2>8. Laporan Harian ke Founder</h2>
  <div class="cash-box">
    <div><b>Pengeluaran Dana Cash ${escapeHtml(trip.trip_name)}</b> — PIC: <b>${escapeHtml(meta.tourLeader || '__________')}</b></div>
    <div style="margin-top:8px;">
      ${days.map((d, i) => `<div>DAY ${i + 1} : ___________________________________________</div>`).join('')}
      <div style="margin-top:6px;"><b>Total Kembali : ___________________________________</b></div>
    </div>
  </div>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=900,height=750');
    if (!win) {
      alert('Popup diblokir browser. Izinkan popup untuk mencetak/simpan PDF.');
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 960, margin: '0 auto', width: '100%' }}>
      {/* Top Action Bar */}
      <div style={{
        background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 16, padding: '12px 16px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10,
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 9,
              color: '#334155', fontSize: 13, fontWeight: 700, minHeight: 36, padding: '0 12px',
              display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', flexShrink: 0,
            }}
          >
            <ArrowLeft size={15} /> Kembali
          </button>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a', lineHeight: 1.3 }}>
              Rundown &amp; Laporan Tour Leader
            </h2>
            <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>
              {trip.trip_name} · {tripParticipants.length} Peserta · {teamCount} Tim
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleCopyWaParticipant}
            style={{
              background: copiedWa ? '#dcfce7' : '#f0fdf4',
              border: `1px solid ${copiedWa ? '#86efac' : '#bbf7d0'}`,
              borderRadius: 9, padding: '8px 12px', fontSize: 12, fontWeight: 700,
              color: '#15803d', display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer',
            }}
          >
            {copiedWa ? <Check size={14} /> : <Copy size={14} />}
            {copiedWa ? 'Tersalin (WA)' : 'Salin WA Peserta'}
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            style={{
              background: '#0284c7', border: 0, borderRadius: 9, padding: '8px 14px',
              fontSize: 12.5, fontWeight: 700, color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(2,132,199,0.22)',
            }}
          >
            <Printer size={15} /> Cetak / PDF (TL)
          </button>
        </div>
      </div>

      {allergyList.length > 0 && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#991b1b' }}>
          <AlertTriangle size={15} style={{ flexShrink: 0 }} />
          <span>
            <b>Catatan Alergi Tamu ({allergyList.length}):</b>{' '}
            {allergyList.map(p => `${p.full_name} (${p.alergi_makanan})`).join(', ')}
          </span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 14, padding: 8 }}>
        {[
          { id: 'tim', label: '1. Tim & Ringkasan' },
          { id: 'kamar', label: `2. Kamar (${meta.rooms.length})` },
          { id: 'harian', label: `3. Makan & Boat (${days.length} Hari)` },
        ].map(tab => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: '1 1 auto', minHeight: 36, padding: '6px 12px', borderRadius: 9,
                fontSize: 12.5, fontWeight: 700, cursor: 'pointer', border: 0,
                background: active ? '#0284c7' : '#f1f5f9',
                color: active ? '#fff' : '#475569',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <datalist id="rundown-employees-list">
        {(employees || []).map(emp => (
          <option key={emp.id} value={emp.full_name} />
        ))}
      </datalist>

      {/* Section 1 & 2: Tim & Ringkasan */}
      {activeTab === 'tim' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* 1. Ringkasan */}
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#0369a1', marginBottom: 10 }}>1. Ringkasan Trip &amp; TL</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#334155', display: 'flex', flexDirection: 'column', gap: 4 }}>
                Tour Leader
                {!manualTlMode && (employees || []).length > 0 ? (
                  <SearchableSelect
                    value={meta.tourLeader}
                    onChange={val => handleSelectTourLeader(val)}
                    placeholder="-- Pilih dari Data Tim --"
                    searchPlaceholder="Cari nama Tour Leader..."
                    style={{ minHeight: 36, height: 36 }}
                    options={[
                      ...(employees || []).map(emp => ({
                        value: emp.full_name,
                        label: emp.full_name,
                        sub: emp.position || '',
                      })),
                      { value: '__manual__', label: '+ Ketik manual...' },
                    ]}
                  />
                ) : (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      type="text"
                      value={meta.tourLeader}
                      onChange={e => handleSelectTourLeader(e.target.value)}
                      placeholder="Nama Tour Leader"
                      list="rundown-employees-list"
                      style={{ flex: 1, minHeight: 36 }}
                    />
                    {(employees || []).length > 0 && (
                      <button
                        type="button"
                        onClick={() => setManualTlMode(false)}
                        style={{ background: '#e0f2fe', color: '#0369a1', border: 0, borderRadius: 7, padding: '0 10px', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}
                      >
                        Pilih List
                      </button>
                    )}
                  </div>
                )}
              </label>

              <label style={{ fontSize: 12, fontWeight: 600, color: '#334155', display: 'flex', flexDirection: 'column', gap: 4 }}>
                Tim Lapangan (Ketik / Klik Tim)
                <input
                  type="text"
                  value={meta.fieldTeam}
                  onChange={e => setMeta(m => ({ ...m, fieldTeam: e.target.value }))}
                  placeholder="Klik nama di bawah atau ketik manual"
                  style={{ minHeight: 36 }}
                />
              </label>

              <label style={{ fontSize: 12, fontWeight: 600, color: '#334155', display: 'flex', flexDirection: 'column', gap: 4 }}>
                Info Kedatangan
                <input type="text" value={meta.arrivalNote} onChange={e => setMeta(m => ({ ...m, arrivalNote: e.target.value }))} style={{ minHeight: 36 }} />
              </label>

              <label style={{ fontSize: 12, fontWeight: 600, color: '#334155', display: 'flex', flexDirection: 'column', gap: 4 }}>
                Info Kepulangan
                <input type="text" value={meta.departureNote} onChange={e => setMeta(m => ({ ...m, departureNote: e.target.value }))} style={{ minHeight: 36 }} />
              </label>
            </div>

            {(employees || []).length > 0 && (
              <div style={{ marginTop: 10 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6 }}>
                  Pilih cepat Tim Lapangan dari Data Tim:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(employees || []).map(emp => {
                    const selected = fieldTeamList.includes(emp.full_name);
                    return (
                      <button
                        key={emp.id}
                        type="button"
                        onClick={() => handleToggleFieldEmployee(emp)}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 5,
                          padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600, cursor: 'pointer',
                          border: selected ? '1px solid #0284c7' : '1px solid #cbd5e1',
                          background: selected ? '#e0f2fe' : '#fff',
                          color: selected ? '#0369a1' : '#475569',
                        }}
                      >
                        {selected ? <Check size={11} /> : <Plus size={11} />}
                        <span>{emp.full_name}</span>
                        {emp.position && <span style={{ opacity: 0.7, fontSize: 10 }}>· {emp.position}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2. Susunan Tim */}
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#0369a1', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Users size={14} /> 2. Susunan Tim
              </span>
              <button type="button" onClick={() => setMeta(m => ({ ...m, teamMembers: [...m.teamMembers, { name: '', role: '' }] }))}
                style={{ background: '#e0f2fe', color: '#0369a1', border: 0, borderRadius: 7, padding: '4px 10px', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Plus size={12} /> Tambah
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {meta.teamMembers.map((tm, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    placeholder="Pilih / ketik nama tim"
                    list="rundown-employees-list"
                    value={tm.name}
                    onChange={e => {
                      const val = e.target.value;
                      const matchedEmp = (employees || []).find(emp => emp.full_name === val);
                      setMeta(m => ({
                        ...m,
                        teamMembers: m.teamMembers.map((x, i) => i === idx
                          ? { ...x, name: val, role: (!x.role && matchedEmp?.position) ? matchedEmp.position : x.role }
                          : x
                        ),
                      }));
                    }}
                    style={{ flex: '1 1 150px', minHeight: 34 }}
                  />
                  <input type="text" placeholder="Peran utama" value={tm.role}
                    onChange={e => setMeta(m => ({ ...m, teamMembers: m.teamMembers.map((x, i) => i === idx ? { ...x, role: e.target.value } : x) }))}
                    style={{ flex: '2 1 190px', minHeight: 34 }} />
                  {meta.teamMembers.length > 1 && (
                    <button type="button" onClick={() => setMeta(m => ({ ...m, teamMembers: m.teamMembers.filter((_, i) => i !== idx) }))}
                      style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: 7, padding: 7, display: 'flex' }}>
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Section 3: Penginapan & Pembagian Kamar */}
      {activeTab === 'kamar' && (
        <div style={{ background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 14, padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#0369a1', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <BedDouble size={14} /> 3. Penginapan &amp; Pembagian Kamar
              </span>
              <button
                type="button"
                onClick={() => {
                  const newIdx = (meta.rooms || []).length;
                  setMeta(m => ({ ...m, rooms: [...m.rooms, normalizeRoom({})] }));
                  setActiveRoomIdx(newIdx);
                }}
                style={{ background: '#e0f2fe', color: '#0369a1', border: 0, borderRadius: 7, padding: '4px 10px', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                <Plus size={12} /> Kamar
              </button>
            </div>

            {tripParticipants.length > 0 && (
              <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: '8px 10px', marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 4 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#334155' }}>
                    Klik peserta untuk masukkan ke <b>Kamar {(meta.rooms[activeRoomIdx]?.roomNo || `#${activeRoomIdx + 1}`)}</b>:
                  </span>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 999,
                    background: unassignedCount === 0 ? '#dcfce7' : '#fef3c7',
                    color: unassignedCount === 0 ? '#166534' : '#92400e',
                  }}>
                    {unassignedCount === 0 ? 'Semua peserta sudah dapat kamar' : `${unassignedCount} belum masuk kamar`}
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {tripParticipants.map(p => {
                    const cleanName = (p.full_name || '').trim();
                    const assigned = guestRoomMap[cleanName.toLowerCase()];
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          if (assigned) setActiveRoomIdx(assigned.idx);
                          else addGuestToRoom(activeRoomIdx, cleanName);
                        }}
                        title={assigned ? `Sudah di ${assigned.label} (klik untuk fokus kamar)` : `Masukkan ke kamar aktif`}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 4,
                          padding: '4px 9px', borderRadius: 999, fontSize: 11, fontWeight: 600, cursor: 'pointer',
                          border: assigned ? '1px solid #86efac' : '1px solid #bae6fd',
                          background: assigned ? '#f0fdf4' : '#f0f9ff',
                          color: assigned ? '#166534' : '#0369a1',
                        }}
                      >
                        {assigned ? <Check size={11} /> : <UserPlus size={11} />}
                        <span>{cleanName}</span>
                        {assigned && <span style={{ fontSize: 10, opacity: 0.75 }}>({assigned.label})</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {meta.rooms.map((rm, idx) => {
                const isActive = idx === activeRoomIdx;
                const roomGuestKeys = new Set((rm.guestList || []).map(g => (g || '').trim().toLowerCase()));
                const availableToPick = tripParticipants.filter(p => !roomGuestKeys.has((p.full_name || '').trim().toLowerCase()));
                return (
                  <div
                    key={idx}
                    onClick={() => setActiveRoomIdx(idx)}
                    style={{
                      display: 'flex', flexDirection: 'column', gap: 8, background: '#fff', padding: 10,
                      borderRadius: 10, border: isActive ? '1.5px solid #0284c7' : '1px solid #e2e8f0',
                      boxShadow: isActive ? '0 0 0 3px rgba(2,132,199,0.08)' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <input type="text" placeholder="Penginapan" value={rm.hotel}
                        onChange={e => setMeta(m => ({ ...m, rooms: m.rooms.map((x, i) => i === idx ? { ...x, hotel: e.target.value } : x) }))}
                        style={{ flex: '1 1 130px', minHeight: 34 }} />
                      <input type="text" placeholder="No. Kamar" value={rm.roomNo}
                        onChange={e => setMeta(m => ({ ...m, rooms: m.rooms.map((x, i) => i === idx ? { ...x, roomNo: e.target.value } : x) }))}
                        style={{ width: 90, minHeight: 34 }} />
                      <input type="text" placeholder="PIC Kamar" list="rundown-employees-list" value={rm.pic}
                        onChange={e => setMeta(m => ({ ...m, rooms: m.rooms.map((x, i) => i === idx ? { ...x, pic: e.target.value } : x) }))}
                        style={{ flex: '1 1 100px', minHeight: 34 }} />
                      <input type="text" placeholder="Jml" value={rm.count}
                        onChange={e => setMeta(m => ({ ...m, rooms: m.rooms.map((x, i) => i === idx ? { ...x, count: e.target.value } : x) }))}
                        style={{ width: 54, minHeight: 34, textAlign: 'center' }} title="Jumlah penghuni" />
                      {meta.rooms.length > 1 && (
                        <button type="button" onClick={(e) => {
                          e.stopPropagation();
                          setMeta(m => ({ ...m, rooms: m.rooms.filter((_, i) => i !== idx) }));
                          setActiveRoomIdx(prev => Math.max(0, prev >= idx ? prev - 1 : prev));
                        }}
                          style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: 7, padding: 7, display: 'flex' }}>
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, paddingTop: 4, borderTop: '1px dashed #e2e8f0' }}>
                      {(rm.guestList || []).map(gName => (
                        <span
                          key={gName}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            background: '#e0f2fe', color: '#0369a1', border: '1px solid #bae6fd',
                            padding: '3px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600,
                          }}
                        >
                          <span>{gName}</span>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); removeGuestFromRoom(idx, gName); }}
                            style={{ background: 'transparent', border: 0, padding: 0, color: '#0369a1', cursor: 'pointer', display: 'flex' }}
                            title="Keluarkan dari kamar"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}

                      {availableToPick.length > 0 && (
                        <div style={{ minWidth: 165 }}>
                          <SearchableSelect
                            value=""
                            clearable={false}
                            onChange={val => {
                              if (val) addGuestToRoom(idx, val);
                            }}
                            placeholder="+ Tambah peserta..."
                            searchPlaceholder="Cari nama peserta..."
                            style={{ minHeight: 28, height: 28, fontSize: 11, borderRadius: 999, border: '1px dashed #94a3b8', background: '#f8fafc' }}
                            options={availableToPick.map(p => {
                              const cleanName = (p.full_name || '').trim();
                              const assigned = guestRoomMap[cleanName.toLowerCase()];
                              return {
                                value: cleanName,
                                label: cleanName,
                                sub: assigned ? `Saat ini di ${assigned.label}` : 'Belum dapat kamar',
                              };
                            })}
                          />
                        </div>
                      )}

                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <input
                          type="text"
                          placeholder="+ Nama manual..."
                          value={manualGuestDrafts[idx] || ''}
                          onChange={e => setManualGuestDrafts(d => ({ ...d, [idx]: e.target.value }))}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addGuestToRoom(idx, manualGuestDrafts[idx]);
                              setManualGuestDrafts(d => ({ ...d, [idx]: '' }));
                            }
                          }}
                          style={{ height: 28, minHeight: 28, width: 120, fontSize: 11, padding: '2px 8px', borderRadius: 999 }}
                        />
                        {(manualGuestDrafts[idx] || '').trim() && (
                          <button
                            type="button"
                            onClick={() => {
                              addGuestToRoom(idx, manualGuestDrafts[idx]);
                              setManualGuestDrafts(d => ({ ...d, [idx]: '' }));
                            }}
                            style={{ background: '#0284c7', color: '#fff', border: 0, borderRadius: 999, padding: '4px 8px', fontSize: 10, fontWeight: 700 }}
                          >
                            Tambah
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {autoMealPics.length > 0 && (
              <div style={{ marginTop: 10, background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 9, padding: '8px 10px', fontSize: 11.5, color: '#166534' }}>
                <b>PIC Makan (Otomatis dari Kamar):</b>{' '}
                {autoMealPics.map(m => `${m.pic}: ${m.note}`).join(' · ')}
              </div>
            )}
          </div>
      )}

      {/* Section 4: Detail Jadwal Makan & Boat per Hari (Khusus TL) */}
      {activeTab === 'harian' && (
        <div style={{ background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 14, padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#0369a1', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Utensils size={15} /> 4. Detail Makan &amp; Boat per Hari (Khusus Tour Leader)
            </span>
            <span style={{ fontSize: 11, color: '#64748b' }}>
              Tidak ikut terkirim ke WA peserta
            </span>
          </div>

          {activeTab === 'harian' && days.length > 1 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {days.map((d, i) => (
                <button
                  key={d.id || i}
                  type="button"
                  onClick={() => setActiveDayIdx(i)}
                  style={{
                    padding: '5px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700, cursor: 'pointer',
                    border: activeDayIdx === i ? '1px solid #0284c7' : '1px solid #cbd5e1',
                    background: activeDayIdx === i ? '#e0f2fe' : '#f8fafc',
                    color: activeDayIdx === i ? '#0369a1' : '#475569',
                  }}
                >
                  {d.title || `DAY ${i + 1}`}
                </button>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {days.map((day, idx) => {
              if (activeTab === 'harian' && idx !== activeDayIdx) return null;
              const log = (meta.dayLogistics || {})[idx] || {};
              const dayDateStr = trip.start_date ? addDaysStr(trip.start_date, idx) : '';
              return (
                <div key={day.id || idx} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>
                      {day.title || `DAY ${idx + 1}`}{dayDateStr ? ` · ${dayDateStr}` : ''}
                    </span>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Anchor size={14} color="#0284c7" />
                      <input
                        type="text"
                        placeholder="Nama Boat (misal: PEPEN)"
                        value={log.boat || ''}
                        onChange={e => updateDayLog(idx, 'boat', e.target.value)}
                        style={{ height: 34, minHeight: 34, width: 190, fontSize: 12, background: '#fff' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 8 }}>
                    <label style={{ fontSize: 11.5, fontWeight: 600, color: '#475569', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      Lunch Tamu (Siang)
                      <input
                        type="text"
                        placeholder={`Contoh: ${tripParticipants.length || 27} box Delfika`}
                        value={log.lunchGuest || ''}
                        onChange={e => updateDayLog(idx, 'lunchGuest', e.target.value)}
                        style={{ minHeight: 36, fontSize: 12, background: '#fff' }}
                      />
                    </label>
                    <label style={{ fontSize: 11.5, fontWeight: 600, color: '#475569', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      Lunch Guide (Siang)
                      <input
                        type="text"
                        placeholder={`Contoh: ${teamCount || 6} box Delfika`}
                        value={log.lunchGuide || ''}
                        onChange={e => updateDayLog(idx, 'lunchGuide', e.target.value)}
                        style={{ minHeight: 36, fontSize: 12, background: '#fff' }}
                      />
                    </label>
                    <label style={{ fontSize: 11.5, fontWeight: 600, color: '#475569', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      Dinner Tamu (Malam)
                      <input
                        type="text"
                        placeholder={`Contoh: ${tripParticipants.length || 27} box Delfika`}
                        value={log.dinnerGuest || ''}
                        onChange={e => updateDayLog(idx, 'dinnerGuest', e.target.value)}
                        style={{ minHeight: 36, fontSize: 12, background: '#fff' }}
                      />
                    </label>
                    <label style={{ fontSize: 11.5, fontWeight: 600, color: '#475569', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      Dinner Guide (Malam)
                      <input
                        type="text"
                        placeholder={`Contoh: ${teamCount || 6} box Delfika`}
                        value={log.dinnerGuide || ''}
                        onChange={e => updateDayLog(idx, 'dinnerGuide', e.target.value)}
                        style={{ minHeight: 36, fontSize: 12, background: '#fff' }}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Step Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <button
          type="button"
          onClick={() => setActiveTab(activeTab === 'harian' ? 'kamar' : 'tim')}
          disabled={activeTab === 'tim'}
          style={{
            background: '#fff', border: '1px solid #cbd5e1', borderRadius: 9, padding: '8px 14px',
            fontSize: 12.5, fontWeight: 700, color: '#334155', opacity: activeTab === 'tim' ? 0.4 : 1,
            display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer',
          }}
        >
          <ChevronLeft size={14} /> Sebelumnya
        </button>

        {activeTab !== 'harian' ? (
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === 'tim' ? 'kamar' : 'harian')}
            style={{
              background: '#0284c7', border: 0, borderRadius: 9, padding: '8px 16px',
              fontSize: 12.5, fontWeight: 700, color: '#fff',
              display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer',
            }}
          >
            Berikutnya <ChevronRight size={14} />
          </button>
        ) : (
          <button
            type="button"
            onClick={handlePrintPdf}
            style={{
              background: '#0284c7', border: 0, borderRadius: 9, padding: '8px 16px',
              fontSize: 12.5, fontWeight: 700, color: '#fff',
              display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer',
            }}
          >
            <Printer size={14} /> Cetak / Simpan PDF (TL)
          </button>
        )}
      </div>
    </div>
  );
}
