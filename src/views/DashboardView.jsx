import React, { useState, useMemo, useEffect } from 'react';
import { Rocket, Wallet, MapPin, Users } from 'lucide-react';
import { money } from '../config.js';
import { getUniqueExpenses } from '../utils.js';

const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];

/* ── Real-time Clock for Jakarta & Banda Neira ─────────────────── */
export function RealtimeClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (date, timeZone) => {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone,
      hourCycle: 'h23',
    }).format(date);
  };

  const jakartaTime = formatTime(time, 'Asia/Jakarta'); // WIB - UTC+7
  const bandaTime = formatTime(time, 'Asia/Jayapura');  // WIT - UTC+9 (Banda Neira, Maluku)

  return (
    <div className="flex items-center gap-6 justify-center">
      {/* Jakarta */}
      <div className="flex flex-col items-center">
        <div className="text-lg font-bold text-blue-600 font-mono">
          {jakartaTime}
        </div>
        <p className="text-gray-600 text-xs font-semibold mt-0.5">Jakarta</p>
      </div>

      {/* Divider */}
      <div className="h-6 w-px bg-gray-300"></div>

      {/* Banda Neira */}
      <div className="flex flex-col items-center">
        <div className="text-lg font-bold text-orange-600 font-mono">
          {bandaTime}
        </div>
        <p className="text-gray-600 text-xs font-semibold mt-1">Banda Neira</p>
      </div>
    </div>
  );
}

/* ── SVG Line Chart ─────────────────────────────────────────────── */
function LineChart({ data, labels, color = '#1e9dbf', height = 200, width = 600, formatValue, emptyMessage }) {
  const [hover, setHover] = useState(null);
  const isMobile = window.innerWidth < 768;
  
  // Responsive chart dimensions
  const chartHeight = isMobile ? 160 : height;
  const chartWidth = isMobile ? 400 : width;

  const isEmpty = data.every(v => v === 0);
  const fmt = formatValue || (v => String(v));

  const padL = 52, padR = 16, padT = 16, padB = 32;
  const chartW = chartWidth - padL - padR;
  const chartH = chartHeight - padT - padB;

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
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} style={{ width: '100%', height: '100%', display: 'block' }}>
        {gridLines.map(({ y }, i) => (
          <line key={i} x1={padL} y1={y} x2={padL + chartW} y2={y} stroke="#f3f4f6" strokeWidth="1" />
        ))}
        <text x={padL + chartW / 2} y={padT + chartH / 2 - 8} textAnchor="middle"
          style={{ fontSize: isMobile ? 12 : 13, fill: '#9ca3af', fontFamily: 'inherit' }}>
          {emptyMessage || 'Belum ada data'}
        </text>
        <text x={padL + chartW / 2} y={padT + chartH / 2 + 12} textAnchor="middle"
          style={{ fontSize: isMobile ? 10 : 11, fill: '#d1d5db', fontFamily: 'inherit' }}>
          Data akan muncul setelah ada pembayaran
        </text>
        {labels.map((m, i) => (
          <text key={i} x={toX(i)} y={padT + chartH + 20} textAnchor="middle"
            style={{ fontSize: isMobile ? 9 : 10, fill: '#d1d5db', fontFamily: 'inherit' }}>{m}</text>
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox={`0 0 ${chartWidth} ${chartHeight}`}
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

const STATUS_COLOR = {
  'Selesai':           { background: '#dcfce7', color: '#15803d' },
  'Dalam Perjalanan':  { background: '#dbeafe', color: '#1d4ed8' },
  'Terkonfirmasi':     { background: '#fef9c3', color: '#a16207' },
  'Perencanaan':       { background: '#f3f4f6', color: '#6b7280' },
  'Batal':             { background: '#fee2e2', color: '#b91c1c' },
};

export function DashboardView({ records, stats }) {
  const isMobile = window.innerWidth < 768;
  const isSmallMobile = window.innerWidth < 480;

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

  // Define styles after variables are available
  const s = {
    wrapper: { display: 'flex', flexDirection: 'column', gap: 20, height: '100vh', overflowY: 'auto', padding: '20px' },

    /* Stat cards row - responsive */
    statRow: { 
      display: 'grid', 
      gap: 16, 
      gridTemplateColumns: isSmallMobile 
        ? '1fr'
        : isMobile 
          ? 'repeat(2, minmax(0,1fr))'
          : 'repeat(5,minmax(0,1fr))' 
    },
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

    /* Middle row - responsive */
    midRow: { 
      display: 'grid', 
      gap: 16, 
      gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr'
    },

    /* Chart card */
    chartCard: {
      background: '#fff',
      border: '1.5px solid #e5e7eb',
      borderRadius: 16,
      padding: isMobile ? '18px 20px' : '22px 24px',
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

    /* Status Pembayaran dan cards lainnya */
    payCard: {
      background: '#fff',
      border: '1.5px solid #e5e7eb',
      borderRadius: 16,
      padding: isMobile ? '18px 20px' : '22px 24px',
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

    /* Bottom row - responsive */
    bottomRow: { 
      display: 'grid', 
      gap: 16, 
      gridTemplateColumns: isSmallMobile 
        ? '1fr'
        : isMobile 
          ? 'repeat(2, minmax(0,1fr))'
          : '1fr 1fr 1fr 1fr' 
    },

    /* Profit card */
    profitCard: {
      background: 'linear-gradient(135deg,#05202b,#0a3a4a)',
      border: 0,
      borderRadius: 16,
      color: '#fff',
      padding: isMobile ? '18px 20px' : '22px 24px',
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
      padding: isMobile ? '18px 20px' : '22px 24px',
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
    },

    /* Recent participants card */
    participantsCard: {
      background: '#fff',
      border: '1.5px solid #e5e7eb',
      borderRadius: 16,
      padding: isMobile ? '18px 20px' : '22px 24px',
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

  const statCards = [
    { label: 'Trip Aktif',       value: stats.trips,        note: 'Total trip terdaftar',  color: '#1e9dbf' },
    { label: 'Total Peserta',    value: stats.participants, note: 'Peserta terdaftar',     color: '#f5921e' },
    { label: 'Total Inventaris', value: stats.inventory,    note: 'Jumlah total aset',     color: '#34d399' },
    { label: 'Total Vendor',     value: stats.vendors,      note: 'Vendor terdaftar',      color: '#8b5cf6' },
    { label: 'Total Karyawan',   value: stats.employees,    note: 'Karyawan aktif',        color: '#ec4899' },
  ];

  const payItems = [
    { label: 'Lunas',           key: 'lunas',  note: 'Pembayaran selesai',      color: '#1e9dbf' },
    { label: 'DP',              key: 'dp 50%', note: 'Down payment', color: '#f5921e' },
    { label: 'Isi formulir',    key: 'unpaid', note: 'Belum bayar',  color: '#ef4444' },
  ];

  return (
    <div className="flex flex-col gap-8 relative">
      {/* Background decorative elements */}
      <div className="absolute top-10 right-10 w-96 h-96 bg-gradient-to-bl from-nejtrip-blue/5 to-transparent rounded-full blur-3xl -z-10"></div>
      <div className="absolute bottom-20 left-10 w-80 h-80 bg-gradient-to-tr from-nejtrip-orange/5 to-transparent rounded-full blur-3xl -z-10"></div>

      {/* Stat cards */}
      <div className={`
        grid gap-4
        ${isSmallMobile 
          ? 'grid-cols-1' 
          : isMobile 
            ? 'grid-cols-2' 
            : 'grid-cols-5'
        }
      `}>
        {statCards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center gap-2 mb-3">
              <div 
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: c.color }}
              />
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">
                {c.label}
              </p>
            </div>
            
            <p 
              className="text-3xl font-bold mb-2"
              style={{ color: c.color }}
            >
              {c.value}
            </p>
            
            <p className="text-gray-500 text-sm">{c.note}</p>
          </div>
        ))}
      </div>

      {/* Chart + Trip Hari Ini */}
      <div className={`
        grid gap-6
        ${isMobile ? 'grid-cols-1' : 'grid-cols-[2fr_1fr]'}
      `}>

        {/* Line chart + Arus Kas */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-6 gap-3">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                Tren Pendapatan & Arus Kas
              </h3>
              <p className="text-gray-600 text-sm">
                Ringkasan 12 bulan terakhir
              </p>
            </div>
            <div className="bg-blue-500 text-white text-xs font-semibold px-4 py-2 rounded-full">
              12 Bulan Terakhir
            </div>
          </div>
          
          <div className="flex-1 min-h-[220px] mb-6 relative z-10">
            <LineChart
              data={revenueByMonth}
              labels={monthLabels}
              color="#1e9dbf"
              height={isMobile ? 180 : 220}
              width={isMobile ? 420 : 660}
              formatValue={v => v === 0 ? 'Rp 0' : money.format(v)}
              emptyMessage="Belum ada data pembayaran"
            />
          </div>
          
          {/* Arus Kas summary */}
          <div className={`
            grid gap-4 p-5 bg-gray-50 rounded-xl mt-6
            ${isSmallMobile ? 'grid-cols-1' : 'grid-cols-3'}
          `}>
            <div>
              <p className="text-gray-600 text-xs font-semibold uppercase mb-2">
                Pendapatan
              </p>
              <p className="text-2xl font-bold text-green-600">
                {money.format(stats.income)}
              </p>
            </div>
            
            <div>
              <p className="text-gray-600 text-xs font-semibold uppercase mb-2">
                Pengeluaran
              </p>
              <p className="text-2xl font-bold text-red-600">
                {money.format(stats.expense)}
              </p>
            </div>
            
            <div>
              <p className="text-gray-600 text-xs font-semibold uppercase mb-2">
                Profit Bersih
              </p>
              <p className={`text-2xl font-bold ${
                stats.income - stats.expense >= 0 ? 'text-blue-600' : 'text-red-600'
              }`}>
                {money.format(stats.income - stats.expense)}
              </p>
            </div>
          </div>
        </div>

        {/* Trip Hari Ini */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
              <Rocket size={20} className="text-orange-500" /> Trip Hari Ini
            </h3>
            <p className="text-gray-600 text-xs">
              {(() => {
                const d = new Date();
                const weekdays = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
                const day = d.getDate();
                const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
                const month = monthNames[d.getMonth()];
                const weekday = weekdays[d.getDay()];
                return `${weekday}, ${day} ${month}`;
              })()}
            </p>
          </div>
          
          <div className="space-y-3">
            {(() => {
              const today = new Date().toISOString().split('T')[0];
              const todayTrips = (records.trips || []).filter(t => t.start_date && t.end_date && today >= t.start_date && today <= t.end_date);
              if (!todayTrips.length) return (
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-gray-500 text-sm">Tidak ada trip hari ini</p>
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
                  <div key={trip.id} className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-gray-900 text-sm font-semibold">
                        {trip.trip_name || 'Unnamed Trip'}
                      </span>
                      <span className="text-xs text-orange-600 font-bold bg-white px-2 py-1 rounded">
                        {Math.round(progress)}%
                      </span>
                    </div>
                    <div className="bg-orange-200 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-orange-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      </div>

      {/* Bottom row: Profit + Status Pembayaran + Recent trips + Recent participants */}
      <div className={`
        grid gap-4
        ${isSmallMobile 
          ? 'grid-cols-1' 
          : isMobile 
            ? 'grid-cols-2' 
            : 'grid-cols-4'
        }
      `}>

        {/* Profit card */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl text-white p-5 flex flex-col gap-3">
          <div>
            <p className="text-gray-300 text-xs font-semibold uppercase tracking-wide mb-1">
              Total Profit Bersih
            </p>
            <p className="text-3xl font-bold">
              {money.format(Math.max(0, stats.income - stats.expense))}
            </p>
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
              <div className="space-y-2">
                <div className="flex h-2 rounded-full overflow-hidden bg-gray-700">
                  {breakdown.map((b, i) => (
                    <div 
                      key={i} 
                      style={{ 
                        width: `${b.val ? (b.val/netProfit)*100 : (i===0?100:0)}%`, 
                        backgroundColor: b.color,
                        opacity: b.val ? 1 : 0.3 
                      }} 
                    />
                  ))}
                </div>
                <div className="space-y-1">
                  {breakdown.map((b, i) => (
                    <div key={i} className="flex justify-between text-base">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: b.color }} />
                        <span className="text-gray-300 text-base font-medium">{b.label}</span>
                      </div>
                      <span className="text-white font-semibold text-base">{money.format(b.val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Status Pembayaran */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col gap-3">
          <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <Wallet size={18} className="text-emerald-500" /> Status Pembayaran
          </h3>
          <div className="flex flex-col gap-2 flex-1">
            {payItems.map((item) => {
              const count = (records.participants || []).filter(p => {
                if (item.key === 'lunas') return p.participant_status === 'Lunas';
                if (item.key === 'dp 50%') return p.participant_status === 'DP';
                if (item.key === 'unpaid') return !p.participant_status || p.participant_status === 'Isi formulir';
                return false;
              }).length;
              return (
                <div key={item.key} className="flex items-center justify-between bg-gray-50 rounded-lg p-3 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-gray-700 text-sm font-medium">{item.label}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold" style={{ color: item.color }}>
                      {count}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent trips */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
            <MapPin size={18} className="text-red-500" /> Trip Terbaru
          </h3>
          <div className="space-y-2">
            {(records.trips || []).slice(0, 3).map(trip => {
              const statusStyle = STATUS_COLOR[trip.status] || { background: '#f3f4f6', color: '#6b7280' };
              return (
                <div key={trip.id} className="bg-gray-50 rounded-lg p-3 grid grid-cols-[1fr_auto_auto] gap-3 items-center">
                  <span className="text-gray-700 text-sm font-medium truncate">
                    {trip.trip_name || 'Unnamed Trip'}
                  </span>
                  <span className="text-gray-500 text-xs font-semibold">
                    {money.format(trip.package_price || 0)}
                  </span>
                  <span 
                    className="rounded-full text-xs font-bold px-2 py-1"
                    style={statusStyle}
                  >
                    {trip.status || 'Planning'}
                  </span>
                </div>
              );
            })}
            {!(records.trips || []).length && (
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <span className="text-gray-400 text-sm">Belum ada trip</span>
              </div>
            )}
          </div>
        </div>

        {/* Recent participants */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Users size={18} className="text-blue-500" /> Peserta Terbaru
          </h3>
          <div className="space-y-2">
            {(records.participants || []).slice(0, 5).map(p => {
              const trip = (records.trips || []).find(t => t.id === p.trip_id);
              return (
                <div key={p.id} className="bg-gray-50 rounded-lg p-3 grid grid-cols-2 gap-3 items-center">
                  <span className="text-gray-700 text-sm font-medium truncate">
                    {p.full_name || 'Unnamed'}
                  </span>
                  <span className="text-gray-500 text-xs font-semibold truncate">
                    {trip ? trip.trip_name : '—'}
                  </span>
                </div>
              );
            })}
            {!(records.participants || []).length && (
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <span className="text-gray-400 text-sm">Belum ada peserta</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
