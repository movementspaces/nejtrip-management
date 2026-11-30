import React, { useState } from 'react';
import { GripVertical, Plus, Trash2, ArrowUp, ArrowDown, Calendar, Clock, Eye, EyeOff } from 'lucide-react';
import { SearchableSelect } from './SearchableSelect.jsx';

const makeId = () => `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const TEMPLATE_5D4N = [
  {
    title: 'DAY 1',
    items: [
      { time: '09:00', text: 'Tiba / Penjemputan di pelabuhan Banda Neira' },
      { time: '', text: 'Welcome drink & Check in penginapan' },
      { time: '11:30', text: 'Lunch & Persiapan Trip' },
      { time: '12:30', text: 'Goa Kelelawar' },
      { time: '', text: 'Lava Flow (Snorkeling)' },
      { time: '', text: 'Sunset Pulau Karaka' },
      { time: '', text: 'Balik ke penginapan, Makan malam & Istirahat' },
    ],
  },
  {
    title: 'DAY 2',
    items: [
      { time: '06:30', text: 'Sarapan' },
      { time: '07:00', text: 'Benteng Belgica (07.00 - 09.30)' },
      { time: '', text: 'Pulau Hatta (Dolphin Area) & Sesi dokumentasi' },
      { time: '', text: 'Freedive (Optional) & Lunch' },
      { time: '', text: 'Pulau Sjahrir, Perkebunan Pala & Tebing Seram' },
      { time: '', text: 'Sunset di boat & Sesi dokumentasi' },
      { time: '', text: 'Balik ke penginapan, Beberes, Dinner & Freetime' },
    ],
  },
  {
    title: 'DAY 3',
    items: [
      { time: '06:30', text: 'Sarapan' },
      { time: '07:30', text: 'Lonthoir, Pohon Sejuta Umat & Sumur Pusaka' },
      { time: '11:30', text: 'Balik ke penginapan & Lunch' },
      { time: '', text: 'Rumah Pengasingan Hatta & Sjahrir' },
      { time: '', text: 'Istana Mini & Rumah Budaya' },
      { time: '', text: 'Briefing Persiapan Tracking, Balik ke penginapan & Dinner' },
    ],
  },
  {
    title: 'DAY 4',
    items: [
      { time: '', text: 'Tracking Gunung Api / Bukit' },
      { time: '11:30', text: 'Turun dari tracking & Lunch' },
      { time: '', text: 'Persiapan Sholat Jumat (bagi muslim) / Istirahat' },
      { time: '', text: 'Belanja oleh-oleh (exclude)' },
      { time: '', text: 'Balik ke penginapan, Dinner & Aktifitas Bebas' },
    ],
  },
  {
    title: 'DAY 5',
    items: [
      { time: '', text: 'Sarapan & Packing - Check out' },
      { time: '10:00', text: 'Menuju pelabuhan' },
      { time: '11:00', text: 'Keberangkatan kepulangan' },
    ],
  },
];

const TEMPLATE_4D3N = [
  {
    title: 'DAY 1',
    items: [
      { time: '09:00', text: 'Tiba / Penjemputan di pelabuhan Banda Neira' },
      { time: '', text: 'Welcome drink, Check in penginapan & Lunch' },
      { time: '', text: 'Goa Kelelawar & Lava Flow (Snorkeling)' },
      { time: '', text: 'Sunset Pulau Karaka, Dinner & Istirahat' },
    ],
  },
  {
    title: 'DAY 2',
    items: [
      { time: '06:30', text: 'Sarapan' },
      { time: '07:00', text: 'Benteng Belgica & Sesi dokumentasi' },
      { time: '', text: 'Pulau Hatta (Snorkeling / Freedive) & Lunch' },
      { time: '', text: 'Pulau Sjahrir, Tebing Seram & Sunset di boat' },
      { time: '', text: 'Balik ke penginapan, Dinner & Freetime' },
    ],
  },
  {
    title: 'DAY 3',
    items: [
      { time: '06:30', text: 'Sarapan & Tracking' },
      { time: '11:30', text: 'Lunch & Istirahat' },
      { time: '', text: 'Lonthoir, Rumah Pengasingan Hatta, Istana Mini & Rumah Budaya' },
      { time: '', text: 'Belanja oleh-oleh, Dinner & Istirahat' },
    ],
  },
  {
    title: 'DAY 4',
    items: [
      { time: '', text: 'Sarapan & Packing - Check out' },
      { time: '', text: 'Menuju pelabuhan & Kepulangan' },
    ],
  },
];

/**
 * Default template presets for 4D3N and 5D4N Banda Neira trips.
 */
export function buildTemplateDays(preset) {
  const source = preset === '5D4N' ? TEMPLATE_5D4N : TEMPLATE_4D3N;
  return source.map(d => ({
    id: makeId(),
    title: d.title,
    items: d.items.map(it => ({ id: makeId(), time: it.time, text: it.text })),
  }));
}

/**
 * Parse existing plain-text itinerary notes into structured days & items.
 */
export function parseNotesToDays(notes, fallbackDuration = '') {
  const raw = String(notes || '').trim();
  if (!raw) {
    return buildTemplateDays(String(fallbackDuration).toUpperCase().includes('5D') ? '5D4N' : '4D3N');
  }

  const lines = raw.split(/\r?\n/);
  const days = [];
  let currentDay = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Match day headers like "*DAY 1 (03 Nov)*", "Hari 1:", "Hari 2 - Banda Neira"
    const unstarred = line.replace(/^\*+|\*+$/g, '').trim();
    const dayMatch = unstarred.match(/^(?:hari|day)\s*(\d+)\s*(.*)$/i);
    if (dayMatch) {
      const num = dayMatch[1];
      const extra = dayMatch[2] ? dayMatch[2].replace(/^[:\-–]\s*/, '').trim() : '';
      currentDay = {
        id: makeId(),
        title: extra ? `DAY ${num} ${extra}` : `DAY ${num}`,
        items: [],
      };
      days.push(currentDay);
      continue;
    }

    if (!currentDay) {
      currentDay = { id: makeId(), title: 'DAY 1', items: [] };
      days.push(currentDay);
    }

    const cleaned = line.replace(/^[•\-*]\s*/, '').trim();
    let team = '';
    let mainPart = cleaned;
    const teamMatch = cleaned.match(/\[Team:\s*([^\]]+)\]\s*$/i);
    if (teamMatch) {
      team = teamMatch[1].trim();
      mainPart = cleaned.slice(0, teamMatch.index).trim();
    }

    const timeMatch = mainPart.match(/^(\d{1,2}[:.]\d{2}(?:\s*-\s*\d{1,2}[:.]\d{2})?)\s*[-–:]\s*(.+)$/);
    if (timeMatch) {
      currentDay.items.push({
        id: makeId(),
        time: timeMatch[1].replace('.', ':').trim(),
        text: timeMatch[2].trim(),
        team,
      });
    } else {
      currentDay.items.push({
        id: makeId(),
        time: '',
        text: mainPart,
        team,
      });
    }
  }

  if (days.length === 0) {
    return buildTemplateDays(String(fallbackDuration).toUpperCase().includes('5D') ? '5D4N' : '4D3N');
  }

  return days;
}

/**
 * Serialize structured days & items back to clean plain-text notes.
 */
export function serializeDaysToNotes(days, includeTeam = true) {
  return (days || [])
    .map((day, idx) => {
      const header = (day.title || `DAY ${idx + 1}`).replace(/:$/, '');
      const body = (day.items || [])
        .filter(it => (it.text || '').trim() || (it.time || '').trim())
        .map(it => {
          const t = (it.time || '').trim();
          const txt = (it.text || '').trim();
          const tm = includeTeam && (it.team || '').trim() ? ` [Team: ${it.team.trim()}]` : '';
          return (t && txt ? `• ${t} - ${txt}` : `• ${txt || t}`) + tm;
        })
        .join('\n');
      return body ? `${header}:\n${body}` : `${header}:`;
    })
    .join('\n\n');
}

function formatTimeTyping(raw, prev = '') {
  // Allow clearing or deleting smoothly (including backspacing past ':')
  if (raw.length < prev.length) return raw;
  // If user is typing a range like "08:00 - 10:00", leave '-' intact
  if (raw.includes('-')) return raw;
  const cleaned = raw.replace(/\./g, ':').replace(/[^\d:]/g, '');
  if (/^\d{3,4}$/.test(cleaned)) {
    const digits = cleaned.slice(0, 4);
    const hh = digits.slice(0, 2);
    const mm = digits.slice(2);
    return mm ? `${hh}:${mm}` : `${hh}:`;
  }
  if (/^\d{2}$/.test(cleaned) && !prev.endsWith(':')) {
    return `${cleaned}:`;
  }
  return cleaned.slice(0, 5);
}

function normalizeTimeBlur(raw) {
  const s = String(raw || '').trim().replace(/\./g, ':');
  if (!s) return '';
  if (s.includes('-')) return s;
  const digits = s.replace(/\D/g, '');
  if (!digits) return s;
  if (digits.length === 1 || digits.length === 2) {
    const h = Math.min(23, Number(digits));
    return `${String(h).padStart(2, '0')}:00`;
  }
  if (digits.length === 3) {
    const h = Math.min(23, Number(digits.slice(0, 1)));
    const m = Math.min(59, Number(digits.slice(1, 3)));
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  const h = Math.min(23, Number(digits.slice(0, 2)));
  const m = Math.min(59, Number(digits.slice(2, 4)));
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function ItineraryBoard({ days, onChange, employees = [] }) {
  const [dragItem, setDragItem] = useState(null);
  const [dragOverTarget, setDragOverTarget] = useState(null);
  const [dragDayIndex, setDragDayIndex] = useState(null);
  const [armedDrag, setArmedDrag] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [pendingPreset, setPendingPreset] = useState(null);
  const [manualTeamIds, setManualTeamIds] = useState({});

  const applyPreset = (preset) => {
    const isUntouched = days.every(d => d.items.length <= 1 && !(d.items[0]?.text || '').trim());
    if (isUntouched) {
      onChange(buildTemplateDays(preset));
    } else {
      setPendingPreset(preset);
    }
  };

  const addDay = () => {
    onChange([
      ...days,
      { id: makeId(), title: `DAY ${days.length + 1}`, items: [{ id: makeId(), time: '', text: '' }] },
    ]);
  };

  const removeDay = (dayIdx) => {
    if (days.length <= 1) return;
    const next = days.filter((_, i) => i !== dayIdx).map((d, i) => ({
      ...d,
      title: /^(?:hari|day)\s+\d+$/i.test(d.title) ? `DAY ${i + 1}` : d.title,
    }));
    onChange(next);
  };

  const updateDayTitle = (dayIdx, title) => {
    onChange(days.map((d, i) => (i === dayIdx ? { ...d, title } : d)));
  };

  const addItem = (dayIdx) => {
    onChange(days.map((d, i) =>
      i === dayIdx ? { ...d, items: [...d.items, { id: makeId(), time: '', text: '' }] } : d
    ));
  };

  const updateItem = (dayIdx, itemIdx, field, value) => {
    onChange(days.map((d, i) =>
      i === dayIdx
        ? { ...d, items: d.items.map((it, j) => (j === itemIdx ? { ...it, [field]: value } : it)) }
        : d
    ));
  };

  const removeItem = (dayIdx, itemIdx) => {
    onChange(days.map((d, i) =>
      i === dayIdx ? { ...d, items: d.items.filter((_, j) => j !== itemIdx) } : d
    ));
  };

  const moveItem = (dayIdx, itemIdx, direction) => {
    const targetIdx = itemIdx + direction;
    const items = [...days[dayIdx].items];
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const [moved] = items.splice(itemIdx, 1);
    items.splice(targetIdx, 0, moved);
    onChange(days.map((d, i) => (i === dayIdx ? { ...d, items } : d)));
  };

  const moveDay = (dayIdx, direction) => {
    const targetIdx = dayIdx + direction;
    if (targetIdx < 0 || targetIdx >= days.length) return;
    const next = [...days];
    const [moved] = next.splice(dayIdx, 1);
    next.splice(targetIdx, 0, moved);
    onChange(next);
  };

  const handleDropOnItem = (targetDayIdx, targetItemIdx) => {
    if (!dragItem) return;
    const { dayIndex: srcDayIdx, itemIndex: srcItemIdx } = dragItem;
    if (srcDayIdx === targetDayIdx && srcItemIdx === targetItemIdx) {
      setDragItem(null);
      setDragOverTarget(null);
      return;
    }

    const next = days.map(d => ({ ...d, items: [...d.items] }));
    const [moved] = next[srcDayIdx].items.splice(srcItemIdx, 1);
    next[targetDayIdx].items.splice(targetItemIdx, 0, moved);
    onChange(next);
    setDragItem(null);
    setDragOverTarget(null);
  };

  const handleDropOnDayEnd = (targetDayIdx) => {
    if (dragDayIndex !== null && dragDayIndex !== targetDayIdx) {
      const next = [...days];
      const [movedDay] = next.splice(dragDayIndex, 1);
      next.splice(targetDayIdx, 0, movedDay);
      onChange(next);
      setDragDayIndex(null);
      return;
    }
    if (!dragItem) return;
    const { dayIndex: srcDayIdx, itemIndex: srcItemIdx } = dragItem;
    const next = days.map(d => ({ ...d, items: [...d.items] }));
    const [moved] = next[srcDayIdx].items.splice(srcItemIdx, 1);
    next[targetDayIdx].items.push(moved);
    onChange(next);
    setDragItem(null);
    setDragOverTarget(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Duration Preset & Controls */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
        gap: 8, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '10px 12px',
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: 4, marginRight: 4 }}>
            <Calendar size={13} color="#0284c7" /> Template:
          </span>
          <button
            type="button"
            onClick={() => applyPreset('4D3N')}
            style={{
              padding: '5px 10px', borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: 'pointer',
              border: days.length === 4 ? '1px solid #0284c7' : '1px solid #cbd5e1',
              background: days.length === 4 ? '#0284c7' : '#fff',
              color: days.length === 4 ? '#fff' : '#334155',
            }}
          >
            4D3N
          </button>
          <button
            type="button"
            onClick={() => applyPreset('5D4N')}
            style={{
              padding: '5px 10px', borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: 'pointer',
              border: days.length === 5 ? '1px solid #0284c7' : '1px solid #cbd5e1',
              background: days.length === 5 ? '#0284c7' : '#fff',
              color: days.length === 5 ? '#fff' : '#334155',
            }}
          >
            5D4N
          </button>
          <button
            type="button"
            onClick={addDay}
            style={{
              padding: '5px 10px', borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: 'pointer',
              background: '#fff', color: '#0369a1', border: '1px solid #bae6fd',
              display: 'inline-flex', alignItems: 'center', gap: 4,
            }}
          >
            <Plus size={12} /> Hari
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview(v => !v)}
          style={{
            padding: '5px 10px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer',
            background: '#fff', color: '#334155', border: '1px solid #cbd5e1',
            display: 'inline-flex', alignItems: 'center', gap: 5,
          }}
        >
          {showPreview ? <EyeOff size={13} /> : <Eye size={13} />}
          <span>{showPreview ? 'Tutup Preview' : 'Preview WA'}</span>
        </button>
      </div>

      {showPreview && (
        <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 10, padding: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#065f46', textTransform: 'uppercase', marginBottom: 6 }}>
            Preview Format Teks WA
          </div>
          <pre style={{ fontSize: 12, color: '#334155', whiteSpace: 'pre-wrap', fontFamily: 'inherit', lineHeight: 1.55, margin: 0 }}>
            {serializeDaysToNotes(days) || '(Belum ada kegiatan)'}
          </pre>
        </div>
      )}

      <p style={{ fontSize: 11.5, color: '#64748b', margin: 0 }}>
        Tarik ikon titik enam untuk mengubah urutan atau memindahkan kegiatan antar hari.
      </p>

      {/* Day Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {days.map((day, dayIdx) => (
          <div
            key={day.id}
            draggable={armedDrag === `day-${dayIdx}`}
            onDragStart={(e) => {
              if (dragItem) return;
              setDragDayIndex(dayIdx);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleDropOnDayEnd(dayIdx);
              setArmedDrag(null);
            }}
            onDragEnd={() => {
              setDragDayIndex(null);
              setDragItem(null);
              setDragOverTarget(null);
              setArmedDrag(null);
            }}
            style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, overflow: 'hidden' }}
          >
            {/* Day Header */}
            <div style={{
              background: '#f1f5f9', borderBottom: '1px solid #e2e8f0',
              padding: '8px 10px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1, minWidth: 160 }}>
                <span
                  onMouseDown={() => setArmedDrag(`day-${dayIdx}`)}
                  onMouseUp={() => setArmedDrag(null)}
                  style={{ cursor: 'grab', color: '#94a3b8', display: 'flex', flexShrink: 0, padding: '4px 2px' }}
                  title="Tarik untuk geser hari"
                >
                  <GripVertical size={15} />
                </span>
                <input
                  type="text"
                  value={day.title}
                  onChange={(e) => updateDayTitle(dayIdx, e.target.value)}
                  placeholder={`DAY ${dayIdx + 1}`}
                  style={{
                    background: '#fff', border: '1px solid #cbd5e1', borderRadius: 7,
                    padding: '4px 10px', fontSize: 13, fontWeight: 700, color: '#0f172a',
                    minHeight: 32, width: '100%', maxWidth: 220,
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => moveDay(dayIdx, -1)}
                  disabled={dayIdx === 0}
                  style={{ padding: 5, borderRadius: 6, background: '#fff', border: '1px solid #e2e8f0', color: '#475569', opacity: dayIdx === 0 ? 0.35 : 1, display: 'flex' }}
                  title="Naikkan hari"
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => moveDay(dayIdx, 1)}
                  disabled={dayIdx === days.length - 1}
                  style={{ padding: 5, borderRadius: 6, background: '#fff', border: '1px solid #e2e8f0', color: '#475569', opacity: dayIdx === days.length - 1 ? 0.35 : 1, display: 'flex' }}
                  title="Turunkan hari"
                >
                  <ArrowDown size={13} />
                </button>
                {days.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeDay(dayIdx)}
                    style={{ padding: 5, borderRadius: 6, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', display: 'flex', marginLeft: 2 }}
                    title="Hapus hari"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>

            {/* Activities List */}
            <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {day.items.length === 0 && (
                <div style={{ textAlign: 'center', padding: '14px 10px', fontSize: 12, color: '#94a3b8', border: '1px dashed #e2e8f0', borderRadius: 8 }}>
                  Belum ada kegiatan. Tarik kegiatan ke sini atau klik Tambah Kegiatan.
                </div>
              )}

              {day.items.map((item, itemIdx) => {
                const isOver = dragOverTarget?.dayIndex === dayIdx && dragOverTarget?.itemIndex === itemIdx;
                return (
                  <div
                    key={item.id}
                    draggable={armedDrag === `item-${dayIdx}-${itemIdx}`}
                    onDragStart={(e) => {
                      e.stopPropagation();
                      setDragItem({ dayIndex: dayIdx, itemIndex: itemIdx });
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (!dragItem) return;
                      if (dragOverTarget?.dayIndex !== dayIdx || dragOverTarget?.itemIndex !== itemIdx) {
                        setDragOverTarget({ dayIndex: dayIdx, itemIndex: itemIdx });
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleDropOnItem(dayIdx, itemIdx);
                      setArmedDrag(null);
                    }}
                    onDragEnd={() => {
                      setDragItem(null);
                      setDragOverTarget(null);
                      setArmedDrag(null);
                    }}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 8px',
                      borderRadius: 8,
                      border: isOver ? '1.5px solid #0284c7' : '1px solid #e2e8f0',
                      background: isOver ? '#f0f9ff' : '#f8fafc',
                    }}
                  >
                    <span
                      onMouseDown={() => setArmedDrag(`item-${dayIdx}-${itemIdx}`)}
                      onMouseUp={() => setArmedDrag(null)}
                      style={{ cursor: 'grab', color: '#94a3b8', display: 'flex', flexShrink: 0, padding: '4px 2px' }}
                      title="Tarik untuk ubah urutan"
                    >
                      <GripVertical size={15} />
                    </span>

                    {/* Time input with auto-format + clickable Clock Picker */}
                    <div style={{ position: 'relative', width: 96, flexShrink: 0 }}>
                      <label
                        title="Pilih jam (Clock Picker)"
                        style={{
                          position: 'absolute',
                          left: 4,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          width: 22,
                          height: 24,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          color: '#0284c7',
                        }}
                      >
                        <Clock size={13} />
                        <input
                          type="time"
                          value={/^\d{2}:\d{2}$/.test(item.time || '') ? item.time : ''}
                          onChange={(e) => updateItem(dayIdx, itemIdx, 'time', e.target.value)}
                          style={{
                            position: 'absolute',
                            inset: 0,
                            opacity: 0,
                            cursor: 'pointer',
                            width: '100%',
                            height: '100%',
                          }}
                        />
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={item.time}
                        onChange={(e) => updateItem(dayIdx, itemIdx, 'time', formatTimeTyping(e.target.value, item.time))}
                        onBlur={(e) => {
                          const normalized = normalizeTimeBlur(e.target.value);
                          if (normalized !== item.time) updateItem(dayIdx, itemIdx, 'time', normalized);
                        }}
                        placeholder="08:00"
                        style={{
                          width: '100%',
                          paddingLeft: 28,
                          paddingRight: 6,
                          minHeight: 32,
                          fontSize: 12,
                          fontWeight: 600,
                          background: '#fff',
                          border: '1px solid #cbd5e1',
                          borderRadius: 7,
                        }}
                      />
                    </div>

                    <input
                      type="text"
                      value={item.text}
                      onChange={(e) => updateItem(dayIdx, itemIdx, 'text', e.target.value)}
                      placeholder="Nama kegiatan..."
                      style={{
                        flex: '2 1 180px',
                        minWidth: 0,
                        paddingLeft: 10,
                        paddingRight: 10,
                        minHeight: 32,
                        fontSize: 13,
                        background: '#fff',
                        border: '1px solid #cbd5e1',
                        borderRadius: 7,
                      }}
                    />

                    {manualTeamIds[item.id] ? (
                      <div style={{ flex: '1 1 135px', minWidth: 0, display: 'flex', gap: 4 }}>
                        <input
                          type="text"
                          value={item.team || ''}
                          onChange={(e) => updateItem(dayIdx, itemIdx, 'team', e.target.value)}
                          placeholder="Ketik PIC / Tim..."
                          style={{
                            flex: 1,
                            minWidth: 0,
                            paddingLeft: 8,
                            paddingRight: 8,
                            minHeight: 32,
                            fontSize: 12,
                            background: '#fff',
                            border: '1px solid #cbd5e1',
                            borderRadius: 7,
                          }}
                        />
                        {employees.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setManualTeamIds(prev => ({ ...prev, [item.id]: false }))}
                            style={{ padding: '0 7px', borderRadius: 7, background: '#f1f5f9', border: '1px solid #cbd5e1', fontSize: 11, fontWeight: 600, color: '#334155', cursor: 'pointer', flexShrink: 0 }}
                            title="Pilih dari daftar Tim"
                          >
                            List
                          </button>
                        )}
                      </div>
                    ) : (
                      <div style={{ flex: '1 1 150px', minWidth: 0 }}>
                        <SearchableSelect
                          value={item.team || ''}
                          onChange={val => {
                            if (val === '__manual__') {
                              setManualTeamIds(prev => ({ ...prev, [item.id]: true }));
                              updateItem(dayIdx, itemIdx, 'team', '');
                            } else {
                              updateItem(dayIdx, itemIdx, 'team', val);
                            }
                          }}
                          placeholder="PIC / Tim (opsional)"
                          searchPlaceholder="Cari nama tim..."
                          style={{ minHeight: 32, height: 32, fontSize: 12 }}
                          options={[
                            ...employees.map(emp => ({
                              value: emp.full_name,
                              label: emp.full_name,
                              sub: emp.position || '',
                            })),
                            ...(item.team && !employees.some(emp => emp.full_name === item.team)
                              ? [{ value: item.team, label: item.team }]
                              : []),
                            { value: '__manual__', label: '+ Ketik manual...' },
                          ]}
                        />
                      </div>
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0, marginLeft: 'auto' }}>
                      <button
                        type="button"
                        onClick={() => moveItem(dayIdx, itemIdx, -1)}
                        disabled={itemIdx === 0}
                        style={{ padding: 5, borderRadius: 6, background: '#fff', border: '1px solid #e2e8f0', color: '#475569', opacity: itemIdx === 0 ? 0.35 : 1, display: 'flex' }}
                        title="Naikkan"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(dayIdx, itemIdx, 1)}
                        disabled={itemIdx === day.items.length - 1}
                        style={{ padding: 5, borderRadius: 6, background: '#fff', border: '1px solid #e2e8f0', color: '#475569', opacity: itemIdx === day.items.length - 1 ? 0.35 : 1, display: 'flex' }}
                        title="Turunkan"
                      >
                        <ArrowDown size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(dayIdx, itemIdx)}
                        style={{ padding: 5, borderRadius: 6, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', display: 'flex' }}
                        title="Hapus kegiatan"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => addItem(dayIdx)}
                style={{
                  width: '100%', padding: '7px 10px', border: '1px dashed #cbd5e1', borderRadius: 8,
                  background: '#fff', fontSize: 12, fontWeight: 600, color: '#0369a1',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, cursor: 'pointer',
                }}
              >
                <Plus size={13} /> Tambah Kegiatan
              </button>
            </div>
          </div>
        ))}
      </div>

      {pendingPreset && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(3px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 1100,
          }}
          onClick={() => setPendingPreset(null)}
        >
          <div
            style={{
              background: '#fff', borderRadius: 16, maxWidth: 400, width: '100%', padding: 20,
              boxShadow: '0 24px 60px rgba(0,0,0,0.22)', border: '1px solid #e2e8f0',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Calendar size={18} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
                  Terapkan Template {pendingPreset}?
                </h4>
              </div>
            </div>
            <p style={{ margin: '0 0 18px', fontSize: 13, color: '#475569', lineHeight: 1.5 }}>
              Susunan itinerary yang sedang diisi saat ini akan diganti dengan template standar <b>{pendingPreset}</b>.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                onClick={() => setPendingPreset(null)}
                style={{
                  background: '#fff', border: '1px solid #cbd5e1', borderRadius: 8,
                  padding: '8px 14px', fontSize: 13, fontWeight: 600, color: '#334155', cursor: 'pointer',
                }}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(buildTemplateDays(pendingPreset));
                  setPendingPreset(null);
                }}
                style={{
                  background: '#0284c7', border: 0, borderRadius: 8,
                  padding: '8px 16px', fontSize: 13, fontWeight: 700, color: '#fff', cursor: 'pointer',
                }}
              >
                Terapkan {pendingPreset}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
