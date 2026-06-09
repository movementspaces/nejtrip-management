import React, { useState, useMemo } from 'react';
import { money } from '../config.js';
import { Metric } from '../components/Metric.jsx';
import { getUniqueExpenses } from '../utils.js';

const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];

/* ── SVG Line Chart ─────────────────────────────────────────────── */
function LineChart({ data, labels, color = '#1e9dbf', height = 200, width = 600, formatValue, emptyMessage }) {
  const [hover, setHover] = useState(null);

  const isEmpty = data.every(v => v === 0);
  const fmt = formatValue || (v => String(v));

  const padL = 52, padR = 16, padT = 16, padB = 32;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const maxVal = isEmpty ? 100 : Math.max(...data) * 1.15;
  const minVal = 0;

  const xStep = chartW / (data.length - 1);
  const toX = i => padL + i * xStep;
  const toY = v => padT + chartH - ((v - minVal) / (maxVal - minVal)) * chartH;

  /* smooth cubic bezier path */
  const pts = data.map((v, i) => ({ x: toX(i), y: toY(v) }));
  const cp  = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

  let linePath = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const mid = cp(pts[i], pts[i + 1]);
    if (i === 0) linePath += ` Q ${pts[i].x} ${pts[i].y} ${mid.x} ${mid.y}`;
    else         linePath += ` T ${mid.x} ${mid.y}`;
  }
  linePath += ` T ${pts[pts.length - 1].x} ${pts[pts.length - 1].y}`;

  const areaPath = `${linePath} L ${pts[pts.length-1].x} ${padT + chartH} L ${pts[0].x} ${padT + chartH} Z`;

  /* y-axis grid ticks */
  const ticks = 4;
  const gridLines = Array.from({ length: ticks + 1 }, (_, i) => {
    const v = minVal + ((maxVal - minVal) * i) / ticks;
    const label = isEmpty ? '' : v >= 1_000_000
      ? `${(v / 1_000_000).toFixed(0)}jt`
      : v >= 1_000
      ? `${(v / 1_000).toFixed(0)}k`
      : Math.round(v);
    return { y: toY(v), label };
  });

  // Empty state overlay
  if (isEmpty) {
    return (
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '100%', display: 'block' }}>
        {gridLines.map(({ y }, i) => (
          <line key={i} x1={padL} y1={y} x2={padL + chartW} y2={y} stroke="#f3f4f6" strokeWidth="1" />
        ))}
        <text x={padL + chartW / 2} y={padT + chartH / 2 - 8} textAnchor="middle"
          style={{ fontSize: 13, fill: '#9ca3af', fontFamily: 'inherit' }}>
          {emptyMessage || 'Belum ada data'}
        </text>
        <text x={padL + chartW / 2} y={padT + chartH / 2 + 12} textAnchor="middle"
          style={{ fontSize: 11, fill: '#d1d5db', fontFamily: 'inherit' }}>
          Data akan muncul setelah ada pembayaran
        </text>
        {labels.map((m, i) => (
          <text key={i} x={toX(i)} y={padT + chartH + 20} textAnchor="middle"
            style={{ fontSize: 10, fill: '#d1d5db', fontFamily: 'inherit' }}>{m}</text>
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}
      onMouseLeave={() => setHover(null)}
    >
      <defs>
        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
        <filter id="tooltipShadow" x="-20%" y="-30%" width="140%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#00000022" />
        </filter>
      </defs>

          {/* y-axis labels */}
          {gridLines.map(({ y, label }, i) => (
            <g key={i}>
              <line x1={padL} y1={y} x2={padL + chartW} y2={y}
                stroke="#e5e7eb" strokeWidth="1" />
              <text x={padL - 6} y={y + 4} textAnchor="end"
                style={{ fontSize: 9, fill: '#9ca3af', fontFamily: 'inherit' }}>
                {label}
              </text>
            </g>
          ))}

      {/* Area fill */}
      <path d={areaPath} fill="url(#areaFill)" />

      {/* Line */}
      <path d={linePath} fill="none" stroke={color} strokeWidth="2.5"
        strokeLinecap="round" strokeLinejoin="round" />

      {/* X-axis labels + hover targets */}
      {pts.map((pt, i) => (
        <g key={i}>
          {/* invisible wide hit area */}
          <rect
            x={pt.x - xStep / 2} y={padT}
            width={xStep} height={chartH}
            fill="transparent"
            style={{ cursor: 'crosshair' }}
            onMouseEnter={() => setHover(i)}
          />
          {/* x labels */}
          <text x={pt.x} y={padT + chartH + 18} textAnchor="middle"
            style={{
              fontSize: 9,
              fill: hover === i ? color : '#9ca3af',
              fontWeight: hover === i ? 700 : 400,
              fontFamily: 'inherit',
            }}>
            {labels[i]}
          </text>
        </g>
      ))}

      {/* Hover elements */}
      {hover !== null && (() => {
        const pt = pts[hover];
        const val = data[hover];
        const tooltipVal = fmt(val);
        /* tooltip box — lebar dinamis tergantung teks */
        const bw = Math.max(80, tooltipVal.length * 7 + 20);
        const bh = 44, br = 8;
        let tx = pt.x - bw / 2;
        if (tx < padL) tx = padL;
        if (tx + bw > padL + chartW) tx = padL + chartW - bw;
        const ty = pt.y - bh - 14;

        return (
          <>
            {/* Vertical dashed line */}
            <line x1={pt.x} y1={padT} x2={pt.x} y2={padT + chartH}
              stroke={color} strokeWidth="1" strokeDasharray="4 3" strokeOpacity="0.5" />

            {/* Dot */}
            <circle cx={pt.x} cy={pt.y} r={5} fill="#fff" stroke={color} strokeWidth="2.5" />

            {/* Tooltip */}
            <rect x={tx} y={ty} width={bw} height={bh} rx={br} ry={br}
              fill="#fff" filter="url(#tooltipShadow)"
              stroke="#e5e7eb" strokeWidth="1" />
            <text x={tx + bw / 2} y={ty + 14} textAnchor="middle"
              style={{ fontSize: 9, fill: '#6b7280', fontFamily: 'inherit', fontWeight: 500 }}>
              {labels[hover]}
            </text>
            <text x={tx + bw / 2} y={ty + 30} textAnchor="middle"
              style={{ fontSize: 11, fill: '#111827', fontFamily: 'inherit', fontWeight: 700 }}>
              {tooltipVal}
            </text>
          </>
        );
      })()}

    </svg>
  );
}

const s = {
  wrapper: { display: 'flex', flexDirection: 'column', gap: 20 },

  /* Stat cards row */
  statRow: { display: 'grid', gap: 16, gridTemplateColumns: 'repeat(5,minmax(0,1fr))' },
  statCard: {
    background: '#fff',
    border: '1.5px solid #e5e7eb',
    borderRadius: 16,
    padding: '20px 22px',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  statLabel: { color: '#6b7280', fontSize: 12, fontWeight: 600, letterSpacing: '.04em', textTransform: 'uppercase', margin: 0 },
  statValue: { fontSize: 26, fontWeight: 800, color: '#111827', margin: 0, lineHeight: 1 },
  statNote: { color: '#9ca3af', fontSize: 12, margin: 0 },
  statDot: {
    position: 'absolute',
    right: -20, top: -20,
    width: 80, height: 80,
    borderRadius: '50%',
    opacity: .08,
  },

  /* Middle row */
  midRow: { display: 'grid', gap: 16, gridTemplateColumns: '2fr 1fr' },

  /* Chart card */
  chartCard: {
    background: '#fff',
    border: '1.5px solid #e5e7eb',
    borderRadius: 16,
    padding: '22px 24px',
    display: 'flex',
    flexDirection: 'column',
  },
  chartHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  chartTitle: { fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 3px' },
  chartSub: { color: '#9ca3af', fontSize: 12, margin: 0 },
  chartTag: {
    background: '#e8f7fb',
    border: '1px solid #9ddaeb',
    borderRadius: 999,
    color: '#0f7a96',
    fontSize: 11,
    fontWeight: 700,
    padding: '5px 12px',
    flexShrink: 0,
  },
  chartWrap: {
    flex: 1,
    minHeight: 200,
  },

  /* Payment status card */
  payCard: {
    background: '#fff',
    border: '1.5px solid #e5e7eb',
    borderRadius: 16,
    padding: '22px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  payTitle: { fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 2px' },
  payItem: {
    alignItems: 'center',
    background: '#f9fafb',
    border: '1.5px solid #f3f4f6',
    borderRadius: 12,
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px 14px',
  },
  payItemLabel: { color: '#374151', fontSize: 13, fontWeight: 500 },
  payItemVal: { fontSize: 18, fontWeight: 800, color: '#111827' },
  payItemSub: { fontSize: 11, color: '#9ca3af', textAlign: 'right' },

  /* Bottom row */
  bottomRow: { display: 'grid', gap: 16, gridTemplateColumns: '1fr 1fr 1fr 1fr' },

  /* Profit card */
  profitCard: {
    background: 'linear-gradient(135deg,#05202b,#0a3a4a)',
    border: 0,
    borderRadius: 16,
    color: '#fff',
    padding: '22px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  profitLabel: { color: '#a5b4fc', fontSize: 12, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase', margin: 0 },
  profitValue: { fontSize: 28, fontWeight: 800, color: '#fff', margin: 0 },
  progressTrack: { background: 'rgba(255,255,255,.15)', borderRadius: 999, height: 8, overflow: 'hidden' },
  progressFill: { background: 'linear-gradient(90deg,#1e9dbf,#f5921e)', borderRadius: 999, height: '100%', transition: 'width .6s ease' },
  profitMeta: {
    alignItems: 'center',
    background: 'rgba(255,255,1,.08)',
    borderRadius: 10,
    display: 'flex',
    justifyContent: 'space-between',
    padding: '10px 14px',
  },
  profitMetaLabel: { color: '#c7d2fe', fontSize: 13 },
  profitMetaVal: { color: '#fff', fontWeight: 800, fontSize: 16 },

  /* Recent trips card */
  tripsCard: {
    background: '#fff',
    border: '1.5px solid #e5e7eb',
    borderRadius: 16,
    padding: '22px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },

  /* Recent participants card */
  participantsCard: {
    background: '#fff',
    border: '1.5px solid #e5e7eb',
    borderRadius: 16,
    padding: '22px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  tripsTitle: { fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 2px' },
  tripRow: {
    alignItems: 'center',
    background: '#f9fafb',
    border: '1.5px solid #f3f4f6',
    borderRadius: 12,
    display: 'grid',
    gap: 10,
    gridTemplateColumns: '1fr auto auto',
    padding: '11px 14px',
  },
  participantRow: {
    alignItems: 'center',
    background: '#f9fafb',
    border: '1.5px solid #f3f4f6',
    borderRadius: 12,
    display: 'grid',
    gap: 10,
    gridTemplateColumns: '1fr 1fr',
    padding: '11px 14px',
  },
  participantName: { color: '#374151', fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  participantTrip: { color: '#6b7280', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' },
  tripName: { color: '#374151', fontSize: 13, fontWeight: 5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  tripPrice: { color: '#6b7280', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' },
  badge: { borderRadius: 999, fontSize: 11, fontWeight: 700, padding: '4px 10px', whiteSpace: 'nowrap' },
  itemsWrapper: { display: 'flex', flexDirection: 'column', gap: 16, flex: 1, minHeight: 0, overflow: 'hidden' },
};

const STATUS_COLOR = {
  'Selesai':           { background: '#dcfce7', color: '#15803d' },
  'Dalam Perjalanan':  { background: '#dbeafe', color: '#1d4ed8' },
  'Terkonfirmasi':     { background: '#fef9c3', color: '#a16207' },
  'Perencanaan':       { background: '#f3f4f6', color: '#6b7280' },
  'Batal':             { background: '#fee2e2', color: '#b91c1c' },
};

export function DashboardView({ records, stats }) {
  const margin = stats.income > 0
    ? Math.round(((stats.income - stats.expense) / stats.income) * 100)
    : 0;

  // Hitung pendapatan bersih (income - expense) per bulan, 12 bulan terakhir
  const revenueByMonth = useMemo(() => {
    const now = new Date();
    const result = Array(12).fill(0);

    // income per bulan dari payments
    (records.payments || []).forEach(p => {
      if (!p.payment_date) return;
      const d = new Date(p.payment_date);
      const monthsAgo = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
      if (monthsAgo >= 0 && monthsAgo < 12) {
        result[11 - monthsAgo] += Number(p.amount || 0);
      }
    });

    // kurangi expense per bulan
    const uniqueExpenses = getUniqueExpenses(records.expenses, records.trips);
    uniqueExpenses.forEach(e => {
      if (!e.expense_date) return;
      const d = new Date(e.expense_date);
      const monthsAgo = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
      if (monthsAgo >= 0 && monthsAgo < 12) {
        result[11 - monthsAgo] -= Number(e.amount || 0);
      }
    });

    // clamp ke 0 supaya grafik tidak negatif
    return result.map(v => Math.max(0, v));
  }, [records.payments, records.expenses, records.trips]);

  // Label bulan: 12 bulan terakhir berurutan
  const monthLabels = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
      return MONTHS[d.getMonth()];
    });
  }, []);

  const statCards = [
    { label: 'Trip Aktif',       value: stats.trips,        note: 'Total trip terdaftar',  color: '#1e9dbf' },
    { label: 'Total Peserta',    value: stats.participants, note: 'Peserta terdaftar',     color: '#f5921e' },
    { label: 'Total Inventaris', value: stats.inventory,    note: 'Jumlah total aset',     color: '#34d399' },
    { label: 'Total Vendor',     value: stats.vendors,      note: 'Vendor terdaftar',      color: '#8b5cf6' },
    { label: 'Total Karyawan',   value: stats.employees,    note: 'Karyawan aktif',        color: '#ec4899' },
  ];

  const payItems = [
    { label: 'Lunas',           key: 'lunas',  note: 'Selesai',      color: '#1e9dbf' },
    { label: 'DP 50%',          key: 'dp 50%', note: 'Dalam proses', color: '#f5921e' },
    { label: 'Belum Bayar',     key: 'unpaid', note: 'Belum bayar',  color: '#ef4444' },
  ];

  return (
    <div style={s.wrapper}>

      {/* Stat cards */}
      <div style={s.statRow}>
        {statCards.map((c) => (
          <div key={c.label} style={s.statCard}>
            <div style={{ ...s.statDot, background: c.color }} />
            <p style={s.statLabel}>{c.label}</p>
            <p style={{ ...s.statValue, color: c.color }}>{c.value}</p>
            <p style={s.statNote}>{c.note}</p>
          </div>
        ))}
      </div>

      {/* Chart + Payment */}
      <div style={s.midRow}>

        {/* Line chart + Arus Kas */}
        <div style={s.chartCard}>
          <div style={s.chartHeader}>
            <div>
              <p style={s.chartTitle}>Tren Pendapatan & Arus Kas</p>
              <p style={s.chartSub}>Ringkasan 12 bulan terakhir</p>
            </div>
            <span style={s.chartTag}>12 Bulan Terakhir</span>
          </div>
          <div style={s.chartWrap}>
            <LineChart
              data={revenueByMonth}
              labels={monthLabels}
              color="#1e9dbf"
              height={200}
              width={600}
              formatValue={v => v === 0 ? 'Rp 0' : money.format(v)}
              emptyMessage="Belum ada data pembayaran"
            />
          </div>
          {/* Arus Kas summary */}
          <div style={{ display: 'flex', gap: 16, marginTop: 14, padding: '14px 16px', background: '#f0fdf4', borderRadius: 12, border: '1.5px solid #bbf7d0', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 120 }}>
              <p style={{ color: '#15803d', fontSize: 10, fontWeight: 700, margin: '0 0 3px', textTransform: 'uppercase', letterSpacing: '.06em' }}>Pendapatan</p>
              <p style={{ color: '#166534', fontSize: 18, fontWeight: 800, margin: 0 }}>{money.format(stats.income)}</p>
            </div>
            <div style={{ flex: 1, minWidth: 120 }}>
              <p style={{ color: '#b91c1c', fontSize: 10, fontWeight: 700, margin: '0 0 3px', textTransform: 'uppercase', letterSpacing: '.06em' }}>Pengeluaran</p>
              <p style={{ color: '#991b1b', fontSize: 18, fontWeight: 800, margin: 0 }}>{money.format(stats.expense)}</p>
            </div>
            <div style={{ flex: 1, minWidth: 120 }}>
              <p style={{ color: '#1e40af', fontSize: 10, fontWeight: 700, margin: '0 0 3px', textTransform: 'uppercase', letterSpacing: '.06em' }}>Selisih (Profit)</p>
              <p style={{ color: stats.income - stats.expense >= 0 ? '#166534' : '#991b1b', fontSize: 18, fontWeight: 800, margin: 0 }}>{money.format(stats.income - stats.expense)}</p>
            </div>
          </div>
        </div>

        {/* Payment status */}
        <div style={s.payCard}>
          <div>
            <p style={s.payTitle}>Status Pembayaran</p>
            <p style={{ color: '#9ca3af', fontSize: 12, margin: 0 }}>Ringkasan pembayaran peserta</p>
          </div>
          {payItems.map(item => {
            const count = (records.participants || []).filter(
              p => String(p.payment_status || '').toLowerCase() === item.key
            ).length;
            return (
              <div key={item.key} style={{ ...s.payItem, borderLeft: `3px solid ${item.color}` }}>
                <div>
                  <p style={s.payItemLabel}>{item.label}</p>
                  <p style={s.payItemSub}>{item.note}</p>
                </div>
                <strong style={{ ...s.payItemVal, color: item.color }}>{count}</strong>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom row: Profit + Trip Hari Ini + Recent trips + Recent participants */}
      <div style={s.bottomRow}>

        {/* Profit card */}
        <div style={s.profitCard}>
          <div>
            <p style={s.profitLabel}>Total Profit Bersih</p>
            <p style={s.profitValue}>{money.format(Math.max(0, stats.income - stats.expense))}</p>
          </div>
          {(() => {
            const netProfit = Math.max(0, stats.income - stats.expense);
            const breakdown = [
              { label: 'Kas (40%)', val: netProfit * 0.40, color: '#34d399' },
              { label: 'Tim (20%)', val: netProfit * 0.20, color: '#60a5fa' },
              { label: 'Owner 1 (15%)', val: netProfit * 0.15, color: '#c084fc' },
              { label: 'Owner 2 (15%)', val: netProfit * 0.15, color: '#f472b6' },
              { label: 'Darurat (10%)', val: netProfit * 0.10, color: '#fbbf24' },
            ];
            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', height: 6, borderRadius: 999, overflow: 'hidden' }}>
                  {breakdown.map((b, i) => (
                    <div key={i} style={{ width: `${b.val ? (b.val/netProfit)*100 : (i===0?100:0)}%`, background: b.color, opacity: b.val ? 1 : 0.2 }} />
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 6 }}>
                  {breakdown.map((b, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: b.color }} />
                        <span style={{ fontSize: 11, color: '#c7d2fe' }}>{b.label}</span>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>{money.format(b.val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Trip Hari Ini */}
        <div style={{ ...s.tripsCard, borderLeft: '3px solid #f5921e' }}>
          <div>
            <p style={s.tripsTitle}>🚀 Trip Hari Ini</p>
            <p style={{ color: '#9ca3af', fontSize: 12, margin: 0 }}>{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          {(() => {
            const today = new Date().toISOString().split('T')[0];
            const todayTrips = (records.trips || []).filter(t => t.start_date && t.end_date && today >= t.start_date && today <= t.end_date);
            if (!todayTrips.length) return (
              <div style={{ ...s.tripRow, gridTemplateColumns: '1fr' }}>
                <span style={{ color: '#9ca3af', fontSize: 13 }}>Tidak ada trip hari ini</span>
              </div>
            );
            return todayTrips.map(trip => {
              const start = new Date(trip.start_date).getTime();
              const end = new Date(trip.end_date).getTime() + (24 * 60 * 60 * 1000);
              const now = new Date().getTime();
              let progress = 0;
              if (end > start) {
                progress = ((now - start) / (end - start)) * 100;
              } else {
                progress = now >= start ? 100 : 0;
              }
              progress = Math.max(0, Math.min(100, progress));
              return (
                <div key={trip.id} style={{ ...s.tripRow, gridTemplateColumns: '1fr', gap: 6, padding: '12px 14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={s.tripName}>{trip.trip_name || 'Unnamed Trip'}</span>
                    <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 600 }}>{Math.round(progress)}%</span>
                  </div>
                  <div style={{ background: '#e5e7eb', borderRadius: 999, height: 6, overflow: 'hidden' }}>
                    <div style={{ background: 'linear-gradient(90deg, #f5921e, #f97316)', height: '100%', width: `${progress}%`, transition: 'width 0.3s' }} />
                  </div>
                </div>
              );
            });
          })()}
        </div>

        {/* Recent trips */}
        <div style={s.tripsCard}>
          <div>
            <p style={s.tripsTitle}>Trip Terbaru</p>
            <p style={{ color: '#9ca3af', fontSize: 12, margin: 0 }}>3 trip terbaru</p>
          </div>
          {(records.trips || []).slice(0, 3).map(trip => {
            const statusStyle = STATUS_COLOR[trip.status] || { background: '#f3f4f6', color: '#6b7280' };
            return (
              <div key={trip.id} style={s.tripRow}>
                <span style={s.tripName}>{trip.trip_name || 'Unnamed Trip'}</span>
                <span style={s.tripPrice}>{money.format(trip.package_price || 0)}</span>
                <span style={{ ...s.badge, ...statusStyle }}>{trip.status || 'Planning'}</span>
              </div>
            );
          })}
          {!(records.trips || []).length && (
            <div style={{ ...s.tripRow, gridTemplateColumns: '1fr' }}>
              <span style={{ color: '#9ca3af', fontSize: 13 }}>Belum ada trip</span>
            </div>
          )}
        </div>

        {/* Recent participants */}
        <div style={s.participantsCard}>
          <div>
            <p style={s.tripsTitle}>Peserta Terbaru</p>
            <p style={{ color: '#9ca3af', fontSize: 12, margin: 0 }}>5 peserta terbaru</p>
          </div>
          {(records.participants || []).slice(0, 5).map(p => {
            const trip = (records.trips || []).find(t => t.id === p.trip_id);
            return (
              <div key={p.id} style={s.participantRow}>
                <span style={s.participantName}>{p.full_name || 'Unnamed'}</span>
                <span style={s.participantTrip}>{trip ? trip.trip_name : '—'}</span>
              </div>
            );
          })}
          {!(records.participants || []).length && (
            <div style={s.participantRow}>
              <span style={{ color: '#9ca3af', fontSize: 13 }}>Belum ada peserta</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
