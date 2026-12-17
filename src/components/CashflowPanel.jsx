import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  DollarSign, Users, FileSpreadsheet, Printer, Plus, Trash2,
  Calendar, Lock, Eye, EyeOff, TrendingUp, Wallet, Briefcase, Search, ChevronDown, X,
} from 'lucide-react';
import { money } from '../config.js';
import { getUniqueExpenses, exportStyledExcel } from '../utils.js';
import { SearchableSelect } from './SearchableSelect.jsx';

const BLUE = '#1e9dbf';

const QUARTERS = [
  { id: 'all', label: 'Semua Kuartal', months: [1,2,3,4,5,6,7,8,9,10,11,12] },
  { id: 'Q1',  label: 'Q1 (Jan – Mar)', months: [1,2,3] },
  { id: 'Q2',  label: 'Q2 (Apr – Jun)', months: [4,5,6] },
  { id: 'Q3',  label: 'Q3 (Jul – Sep)', months: [7,8,9] },
  { id: 'Q4',  label: 'Q4 (Okt – Des)', months: [10,11,12] },
];

const CREW_ROLES = [
  'Tour Leader',
  'Tim Lapangan',
  'Guide',
  'Dokumentasi / Editor',
  'Drone',
  'Tracking Guide',
  'Driver / Boat',
];

function getQuarterFromDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return null;
  const m = d.getMonth() + 1;
  const y = d.getFullYear();
  const q = m <= 3 ? 'Q1' : m <= 6 ? 'Q2' : m <= 9 ? 'Q3' : 'Q4';
  return { year: y, month: m, quarter: q };
}

function formatRupiahInput(val) {
  const digits = String(val ?? '').replace(/\D/g, '');
  return digits ? Number(digits).toLocaleString('id-ID') : '';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadCleanCsv(filename, title, subtitle, headers, rows, totalRow = null) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    esc(title),
    esc(subtitle),
    esc(`Diekspor pada: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`),
    '',
    headers.map(esc).join(','),
    ...rows.map(r => r.map(esc).join(',')),
  ];
  if (totalRow) {
    lines.push('');
    lines.push(totalRow.map(esc).join(','));
  }
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function CashflowPanel({ records = {}, userRole, supabase, onReload, onToast }) {
  const currentYear = new Date().getFullYear();
  const [activeTab, setActiveTab] = useState('trips'); // 'trips' | 'crew' | 'quarterly'
  const [selectedYear, setSelectedYear] = useState(String(currentYear));
  const [selectedQuarter, setSelectedQuarter] = useState('all');
  const [query, setQuery] = useState('');
  const [hidePastTrips, setHidePastTrips] = useState(false);

  // Crew salary form state
  const [crewTripId, setCrewTripId] = useState('');
  const [crewTripDropdownOpen, setCrewTripDropdownOpen] = useState(false);
  const [crewTripSearch, setCrewTripSearch] = useState('');
  const crewTripDropdownRef = useRef(null);
  const [crewEmpId, setCrewEmpId] = useState('');
  const [crewRole, setCrewRole] = useState('Tour Leader');
  const [crewFee, setCrewFee] = useState('');
  const [savingCrew, setSavingCrew] = useState(false);

  useEffect(() => {
    const handleOutside = (e) => {
      if (crewTripDropdownRef.current && !crewTripDropdownRef.current.contains(e.target)) {
        setCrewTripDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const hideFinance = userRole !== 'owner';
  const trips = records.trips || [];
  const participants = records.participants || [];
  const payments = records.payments || [];
  const expenses = records.expenses || [];
  const tripCrews = records.trip_crews || [];
  const employees = records.employees || [];
  const employeeEarnings = records.employee_earnings || [];

  const empMap = useMemo(() => Object.fromEntries(employees.map(e => [e.id, e])), [employees]);
  const tripMap = useMemo(() => Object.fromEntries(trips.map(t => [t.id, t])), [trips]);

  const availableYears = useMemo(() => {
    const yrs = new Set([currentYear]);
    trips.forEach(t => {
      if (t.start_date) {
        const y = new Date(t.start_date + 'T00:00:00').getFullYear();
        if (!isNaN(y)) yrs.add(y);
      }
    });
    return Array.from(yrs).sort((a, b) => b - a);
  }, [trips, currentYear]);

  const uniqueExpenses = useMemo(() => getUniqueExpenses(expenses, trips), [expenses, trips]);

  // Pre-compute cashflow per trip
  const tripCashflows = useMemo(() => {
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const needle = query.trim().toLowerCase();

    return trips
      .map(trip => {
        const qInfo = getQuarterFromDate(trip.start_date);
        const pList = participants.filter(
          p => p.trip_id === trip.id && p.participant_status !== 'Batal' && p.participant_status !== 'Batal & Refunded'
        );
        const pIds = new Set(pList.map(p => p.id));

        const income = payments
          .filter(pay => pIds.has(pay.participant_id))
          .reduce((s, pay) => s + Number(pay.amount || 0), 0);

        const tripExp = uniqueExpenses
          .filter(e => e.trip_id === trip.id)
          .reduce((s, e) => s + Number(e.amount || 0), 0);

        const crews = tripCrews.filter(c => c.trip_id === trip.id);
        const crewFeeTotal = crews.reduce((s, c) => s + Number(c.fee || 0), 0);

        const totalOut = tripExp + crewFeeTotal;
        const net = income - totalOut;
        const refDate = trip.end_date || trip.start_date;
        const isPast = trip.status === 'Selesai' || Boolean(refDate && refDate < todayStr);

        return {
          trip,
          qInfo,
          participantCount: pList.length,
          income,
          tripExp,
          crewFeeTotal,
          crews,
          totalOut,
          net,
          isPast,
        };
      })
      .filter(row => {
        if (hidePastTrips && row.isPast) return false;
        if (selectedYear !== 'all' && row.qInfo && String(row.qInfo.year) !== selectedYear) return false;
        if (selectedQuarter !== 'all' && row.qInfo && row.qInfo.quarter !== selectedQuarter) return false;
        if (needle) {
          const txt = `${row.trip.trip_name || ''} ${row.trip.trip_code || ''} ${row.trip.trip_type || ''}`.toLowerCase();
          if (!txt.includes(needle)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.trip.start_date || '').localeCompare(a.trip.start_date || ''));
  }, [trips, participants, payments, uniqueExpenses, tripCrews, hidePastTrips, selectedYear, selectedQuarter, query]);

  // Operational (non-trip) expenses & monthly employee earnings for the selected Year & Quarter
  const periodTotals = useMemo(() => {
    const qObj = QUARTERS.find(q => q.id === selectedQuarter) || QUARTERS[0];
    const matchDate = (dateStr) => {
      const info = getQuarterFromDate(dateStr);
      if (!info) return selectedYear === 'all' && selectedQuarter === 'all';
      if (selectedYear !== 'all' && String(info.year) !== selectedYear) return false;
      if (selectedQuarter !== 'all' && info.quarter !== selectedQuarter) return false;
      return true;
    };

    const matchMonthStr = (ym) => {
      if (!ym) return false;
      const [y, m] = ym.split('-').map(Number);
      if (selectedYear !== 'all' && String(y) !== selectedYear) return false;
      if (selectedQuarter !== 'all' && !qObj.months.includes(m)) return false;
      return true;
    };

    const tripIncome = tripCashflows.reduce((s, r) => s + r.income, 0);
    const tripExpense = tripCashflows.reduce((s, r) => s + r.tripExp, 0);
    const tripCrewFee = tripCashflows.reduce((s, r) => s + r.crewFeeTotal, 0);

    const officeExpense = uniqueExpenses
      .filter(e => !e.trip_id && matchDate(e.expense_date))
      .reduce((s, e) => s + Number(e.amount || 0), 0);

    const monthlyPayroll = employeeEarnings
      .filter(ee => matchMonthStr(ee.period_month))
      .reduce((s, ee) => s + Number(ee.salary_amount || 0) + Number(ee.bonus_amount || 0) - Number(ee.deduction_amount || 0), 0);

    const netCashflow = tripIncome - tripExpense - tripCrewFee - officeExpense;
    const positiveProfit = Math.max(0, netCashflow);

    return {
      tripCount: tripCashflows.length,
      tripIncome,
      tripExpense,
      tripCrewFee,
      officeExpense,
      monthlyPayroll,
      netCashflow,
      allocations: {
        kas: positiveProfit * 0.40,
        tim: positiveProfit * 0.20,
        owner1: positiveProfit * 0.15,
        owner2: positiveProfit * 0.15,
        darurat: positiveProfit * 0.10,
      },
    };
  }, [tripCashflows, uniqueExpenses, employeeEarnings, selectedYear, selectedQuarter]);

  // Filtered crew assignments & per-member summary
  const filteredCrews = useMemo(() => {
    const allowedTripIds = new Set(tripCashflows.map(r => r.trip.id));
    return tripCrews.filter(c => {
      if (crewTripId && c.trip_id !== crewTripId) return false;
      if (!crewTripId && (selectedYear !== 'all' || selectedQuarter !== 'all') && !allowedTripIds.has(c.trip_id)) return false;
      return true;
    });
  }, [tripCrews, tripCashflows, crewTripId, selectedYear, selectedQuarter]);

  const crewSummaryByEmp = useMemo(() => {
    const map = {};
    filteredCrews.forEach(c => {
      const empName = empMap[c.employee_id]?.full_name || 'Tim';
      if (!map[empName]) map[empName] = { name: empName, trips: 0, totalFee: 0 };
      map[empName].trips += 1;
      map[empName].totalFee += Number(c.fee || 0);
    });
    return Object.values(map).sort((a, b) => b.totalFee - a.totalFee);
  }, [filteredCrews, empMap]);

  const handleSaveCrew = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    if (!crewTripId || !crewEmpId || !crewFee) {
      onToast?.('error', 'Data Belum Lengkap', 'Pilih Trip, Anggota Tim, dan isi nominal Fee.');
      return;
    }
    setSavingCrew(true);
    try {
      const { error } = await supabase.from('trip_crews').insert({
        trip_id: crewTripId,
        employee_id: crewEmpId,
        role: crewRole || 'Tim Lapangan',
        fee: Number(String(crewFee).replace(/\D/g, '')) || 0,
      });
      if (error) throw error;
      setCrewEmpId('');
      setCrewFee('');
      await onReload?.();
      onToast?.('success', 'Gaji Tim Tersimpan', 'Fee kru trip berhasil ditambahkan ke arus kas.');
    } catch (err) {
      onToast?.('error', 'Gagal Menyimpan', err.message);
    } finally {
      setSavingCrew(false);
    }
  };

  const handleDeleteCrew = async (id) => {
    if (!supabase) return;
    try {
      const { error } = await supabase.from('trip_crews').delete().eq('id', id);
      if (error) throw error;
      await onReload?.();
      onToast?.('success', 'Dihapus', 'Data fee kru trip berhasil dihapus.');
    } catch (err) {
      onToast?.('error', 'Gagal Menghapus', err.message);
    }
  };

  const periodLabel = `${selectedQuarter === 'all' ? 'Semua Kuartal' : selectedQuarter} · ${selectedYear === 'all' ? 'Semua Tahun' : selectedYear}`;

  const handleExportQuarterCsv = () => {
    const headers = ['Kode Trip', 'Nama Trip', 'Tanggal Mulai', 'Kuartal', 'Peserta', 'Pemasukan (Rp)', 'Pengeluaran Trip (Rp)', 'Gaji Tim Trip (Rp)', 'Arus Kas Bersih (Rp)'];
    const rows = tripCashflows.map(r => [
      r.trip.trip_code || '-',
      r.trip.trip_name || '-',
      r.trip.start_date || '-',
      r.qInfo ? `${r.qInfo.quarter} ${r.qInfo.year}` : '-',
      r.participantCount,
      r.income,
      r.tripExp,
      r.crewFeeTotal,
      r.net,
    ]);
    const totalRow = [
      'TOTAL',
      `${tripCashflows.length} Trip`,
      '',
      '',
      tripCashflows.reduce((s, r) => s + r.participantCount, 0),
      periodTotals.tripIncome,
      periodTotals.tripExpense,
      periodTotals.tripCrewFee,
      periodTotals.tripIncome - periodTotals.tripExpense - periodTotals.tripCrewFee,
    ];
    exportStyledExcel({
      filename: `laporan_arus_kas_${selectedQuarter}_${selectedYear}.xlsx`,
      sheetName: 'Arus Kas',
      title: 'LAPORAN ARUS KAS & GAJI TIM NEJTRIP',
      subtitle: `Periode: ${periodLabel} | Pengeluaran Kantor: Rp ${periodTotals.officeExpense.toLocaleString('id-ID')}`,
      headers,
      rows,
      totalRow,
      centerCols: [2, 3, 4],
      currencyCols: [5, 6, 7, 8],
      sumCols: [4, 5, 6, 7, 8],
      rowFormulaCols: { 8: (r) => `F${r}-G${r}-H${r}` },
    });
  };

  const handlePrintQuarterPdf = () => {
    const tripRowsHtml = tripCashflows.map(r => `
      <tr>
        <td>${escapeHtml(r.trip.trip_code || '-')}</td>
        <td><b>${escapeHtml(r.trip.trip_name || '-')}</b><br><span style="color:#64748b;font-size:10px;">${escapeHtml(r.trip.start_date || '-')}</span></td>
        <td style="text-align:center;">${r.participantCount}</td>
        <td style="text-align:right;">${money.format(r.income)}</td>
        <td style="text-align:right;">${money.format(r.tripExp)}</td>
        <td style="text-align:right;">${money.format(r.crewFeeTotal)}</td>
        <td style="text-align:right;font-weight:700;color:${r.net >= 0 ? '#0369a1' : '#dc2626'};">${money.format(r.net)}</td>
      </tr>
    `).join('');

    const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Laporan Arus Kas Kuartal - ${escapeHtml(periodLabel)}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; padding: 24px; font-size: 11.5px; line-height: 1.45; }
    h1 { font-size: 18px; margin: 0 0 4px; color: #0f172a; }
    .sub { font-size: 12.5px; color: #0369a1; font-weight: 700; margin-bottom: 14px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
    .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; background: #f8fafc; }
    .kpi-label { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: 700; }
    .kpi-val { font-size: 14px; font-weight: 800; margin-top: 4px; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
    th { background: #f1f5f9; font-size: 10.5px; text-transform: uppercase; color: #334155; }
    @media print { body { padding: 10px; } }
  </style>
</head>
<body>
  <h1>Laporan Arus Kas &amp; Profit — Nejtrip</h1>
  <div class="sub">Periode: ${escapeHtml(periodLabel)} · Dicetak ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>

  <div class="kpi-grid">
    <div class="kpi"><div class="kpi-label">Pemasukan Trip</div><div class="kpi-val" style="color:#16a34a;">${money.format(periodTotals.tripIncome)}</div></div>
    <div class="kpi"><div class="kpi-label">Pengeluaran Trip</div><div class="kpi-val" style="color:#dc2626;">${money.format(periodTotals.tripExpense)}</div></div>
    <div class="kpi"><div class="kpi-label">Gaji Tim Trip</div><div class="kpi-val" style="color:#d97706;">${money.format(periodTotals.tripCrewFee)}</div></div>
    <div class="kpi"><div class="kpi-label">Arus Kas Bersih</div><div class="kpi-val" style="color:#0284c7;">${money.format(periodTotals.netCashflow)}</div></div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Kode</th><th>Trip</th><th style="text-align:center;">Peserta</th>
        <th style="text-align:right;">Pemasukan</th><th style="text-align:right;">Biaya Trip</th>
        <th style="text-align:right;">Gaji Tim</th><th style="text-align:right;">Arus Kas Bersih</th>
      </tr>
    </thead>
    <tbody>
      ${tripRowsHtml || '<tr><td colspan="7" style="text-align:center;color:#94a3b8;">Tidak ada data trip</td></tr>'}
    </tbody>
    <tfoot>
      <tr style="background:#f1f5f9;font-weight:700;">
        <td colspan="3">TOTAL (${tripCashflows.length} Trip)</td>
        <td style="text-align:right;">${money.format(periodTotals.tripIncome)}</td>
        <td style="text-align:right;">${money.format(periodTotals.tripExpense)}</td>
        <td style="text-align:right;">${money.format(periodTotals.tripCrewFee)}</td>
        <td style="text-align:right;">${money.format(periodTotals.tripIncome - periodTotals.tripExpense - periodTotals.tripCrewFee)}</td>
      </tr>
    </tfoot>
  </table>

  <table>
    <thead><tr><th colspan="2">Ringkasan Tambahan &amp; Alokasi Laba Kuartal</th></tr></thead>
    <tbody>
      <tr><td>Pengeluaran Operasional Kantor (Non-Trip)</td><td style="text-align:right;font-weight:700;">${money.format(periodTotals.officeExpense)}</td></tr>
      <tr><td>Referensi Gaji Bulanan Tim (Penghasilan Tim)</td><td style="text-align:right;font-weight:700;">${money.format(periodTotals.monthlyPayroll)}</td></tr>
      <tr><td><b>Arus Kas Bersih Setelah Operasional Kantor</b></td><td style="text-align:right;font-weight:800;color:#0284c7;">${money.format(periodTotals.netCashflow)}</td></tr>
      <tr><td>Alokasi Kas Perusahaan (40%)</td><td style="text-align:right;">${money.format(periodTotals.allocations.kas)}</td></tr>
      <tr><td>Alokasi Bonus Tim (20%)</td><td style="text-align:right;">${money.format(periodTotals.allocations.tim)}</td></tr>
      <tr><td>Alokasi Owner 1 (15%) &amp; Owner 2 (15%)</td><td style="text-align:right;">${money.format(periodTotals.allocations.owner1)} / ${money.format(periodTotals.allocations.owner2)}</td></tr>
      <tr><td>Alokasi Dana Darurat (10%)</td><td style="text-align:right;">${money.format(periodTotals.allocations.darurat)}</td></tr>
    </tbody>
  </table>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=960,height=750');
    if (!win) return alert('Popup diblokir browser.');
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  const selectStyle = {
    background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 9,
    color: '#334155', fontSize: 12.5, fontWeight: 600, height: 36, padding: '0 10px',
  };

  const blurCls = hideFinance ? 'blur-[6px] select-none' : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header & Global Period Filter */}
      <div style={{
        background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 16, padding: '16px 18px',
        display: 'flex', flexDirection: 'column', gap: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Arus Kas, Gaji Tim &amp; Laporan Kuartal</h2>
            <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>
              Otomatis menghitung pemasukan, pengeluaran trip, fee tim per trip, dan laporan per kuartal.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleExportQuarterCsv}
              style={{
                background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 9, color: '#15803d',
                fontSize: 12, fontWeight: 700, height: 36, padding: '0 12px', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 5,
              }}
            >
              <FileSpreadsheet size={14} /> Export Excel
            </button>
            {!hideFinance && (
              <button
                type="button"
                onClick={handlePrintQuarterPdf}
                style={{
                  background: '#0284c7', border: 0, borderRadius: 9, color: '#fff',
                  fontSize: 12, fontWeight: 700, height: 36, padding: '0 14px', cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                }}
              >
                <Printer size={14} /> Cetak / PDF
              </button>
            )}
          </div>
        </div>

        {/* Filter Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <select style={selectStyle} value={selectedYear} onChange={e => setSelectedYear(e.target.value)}>
            <option value="all">Semua Tahun</option>
            {availableYears.map(y => <option key={y} value={String(y)}>Tahun {y}</option>)}
          </select>
          <select style={selectStyle} value={selectedQuarter} onChange={e => setSelectedQuarter(e.target.value)}>
            {QUARTERS.map(q => <option key={q.id} value={q.id}>{q.label}</option>)}
          </select>
          <input
            type="search"
            placeholder="Cari trip..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{ ...selectStyle, flex: '1 1 160px', maxWidth: 220, cursor: 'text' }}
          />
          <button
            type="button"
            onClick={() => setHidePastTrips(v => !v)}
            style={{
              ...selectStyle, display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer',
              background: hidePastTrips ? '#f8fafc' : '#f0fdf4',
              borderColor: hidePastTrips ? '#cbd5e1' : '#86efac',
              color: hidePastTrips ? '#475569' : '#15803d',
            }}
          >
            {hidePastTrips ? <Eye size={13} /> : <EyeOff size={13} />}
            {hidePastTrips ? 'Tampilkan Trip Lewat' : 'Sembunyikan Trip Lewat'}
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, paddingTop: 4 }}>
          {[
            { id: 'trips', label: `Arus Kas per Trip (${tripCashflows.length})`, icon: TrendingUp },
            { id: 'crew', label: `Gaji Tim per Trip (${filteredCrews.length})`, icon: Users },
            { id: 'quarterly', label: 'Laporan Kuartal', icon: Calendar },
          ].map(t => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                style={{
                  flex: '1 1 auto', minHeight: 38, padding: '0 14px', borderRadius: 10, border: 0,
                  fontSize: 12.5, fontWeight: 700, cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  background: active ? BLUE : '#f1f5f9',
                  color: active ? '#fff' : '#475569',
                }}
              >
                <Icon size={14} /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="text-[11px] font-bold uppercase text-gray-500">Pemasukan Trip</div>
          <div className={`text-lg sm:text-xl font-extrabold text-green-600 mt-1 ${blurCls}`}>{money.format(periodTotals.tripIncome)}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="text-[11px] font-bold uppercase text-gray-500">Pengeluaran Trip</div>
          <div className={`text-lg sm:text-xl font-extrabold text-red-600 mt-1 ${blurCls}`}>{money.format(periodTotals.tripExpense)}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="text-[11px] font-bold uppercase text-gray-500">Gaji Tim Trip</div>
          <div className={`text-lg sm:text-xl font-extrabold text-amber-600 mt-1 ${blurCls}`}>{money.format(periodTotals.tripCrewFee)}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-bold uppercase text-gray-500">Arus Kas Bersih</span>
            {hideFinance && <Lock size={12} className="text-gray-400" />}
          </div>
          <div className={`text-lg sm:text-xl font-extrabold mt-1 ${periodTotals.netCashflow >= 0 ? 'text-sky-600' : 'text-red-600'} ${blurCls}`}>
            {money.format(periodTotals.netCashflow)}
          </div>
        </div>
      </div>

      {/* TAB 1: ARUS KAS PER TRIP */}
      {activeTab === 'trips' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {tripCashflows.length === 0 ? (
            <div style={{ background: '#fff', border: '1px solid #e2eaed', borderRadius: 14, padding: 36, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
              Tidak ada trip pada periode ini.
            </div>
          ) : (
            tripCashflows.map(row => (
              <div key={row.trip.id} style={{
                background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 14, padding: '14px 16px',
                display: 'flex', flexDirection: 'column', gap: 10,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{row.trip.trip_name}</div>
                    <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>
                      {row.trip.trip_code || '-'} · {row.trip.start_date || '-'} · {row.participantCount} Peserta
                      {row.qInfo ? ` · ${row.qInfo.quarter} ${row.qInfo.year}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setCrewTripId(row.trip.id); setActiveTab('crew'); }}
                    style={{
                      background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 8,
                      color: '#0369a1', fontSize: 11.5, fontWeight: 700, padding: '6px 10px', cursor: 'pointer',
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                    }}
                  >
                    <Users size={13} /> Gaji Tim ({row.crews.length})
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-dashed border-gray-200">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Pemasukan</div>
                    <div className={`text-sm font-bold text-green-600 ${blurCls}`}>{money.format(row.income)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Biaya Trip</div>
                    <div className={`text-sm font-bold text-red-600 ${blurCls}`}>{money.format(row.tripExp)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Gaji Tim</div>
                    <div className={`text-sm font-bold text-amber-600 ${blurCls}`}>{money.format(row.crewFeeTotal)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Arus Kas Bersih</div>
                    <div className={`text-sm font-extrabold ${row.net >= 0 ? 'text-sky-600' : 'text-red-600'} ${blurCls}`}>{money.format(row.net)}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: GAJI TIM PER TRIP */}
      {activeTab === 'crew' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <form onSubmit={handleSaveCrew} style={{
            background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 14, padding: 16,
            display: 'flex', flexDirection: 'column', gap: 10,
          }}>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0369a1', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Plus size={15} /> Catat Fee / Gaji Tim per Trip
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 10 }}>
              <SearchableSelect
                value={crewTripId}
                onChange={setCrewTripId}
                placeholder="-- Pilih Trip --"
                searchPlaceholder="Cari nama trip..."
                options={trips.map(t => ({
                  value: t.id,
                  label: t.trip_name || 'Trip',
                  sub: [t.start_date, t.trip_type].filter(Boolean).join(' · '),
                }))}
              />
              <SearchableSelect
                value={crewEmpId}
                onChange={setCrewEmpId}
                placeholder="-- Pilih Anggota Tim --"
                searchPlaceholder="Cari nama tim..."
                options={employees.map(emp => ({
                  value: emp.id,
                  label: emp.full_name,
                  sub: emp.position || '',
                }))}
              />
              <SearchableSelect
                value={crewRole}
                onChange={setCrewRole}
                clearable={false}
                placeholder="-- Pilih Peran --"
                searchPlaceholder="Cari peran..."
                options={CREW_ROLES}
              />
              <input
                type="text"
                inputMode="numeric"
                placeholder="Fee / Gaji (Rp)"
                value={formatRupiahInput(crewFee)}
                onChange={e => setCrewFee(e.target.value.replace(/\D/g, ''))}
                style={{ minHeight: 38, fontWeight: 700, color: BLUE, background: '#fff' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              {crewTripId ? (
                <button type="button" onClick={() => setCrewTripId('')} style={{ background: '#f1f5f9', border: 0, borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 600, color: '#475569' }}>
                  Tampilkan Semua Trip
                </button>
              ) : <span />}
              <button
                type="submit"
                disabled={savingCrew}
                style={{
                  background: BLUE, border: 0, borderRadius: 9, color: '#fff',
                  fontSize: 12.5, fontWeight: 700, padding: '9px 18px', cursor: 'pointer',
                  opacity: savingCrew ? 0.6 : 1,
                }}
              >
                {savingCrew ? 'Menyimpan...' : 'Simpan Fee Tim'}
              </button>
            </div>
          </form>

          {/* Ringkasan per Anggota Tim */}
          {crewSummaryByEmp.length > 0 && (
            <div style={{ background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 14, padding: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>
                Rekap Gaji Tim ({periodLabel})
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 210px), 1fr))', gap: 8 }}>
                {crewSummaryByEmp.map(item => (
                  <div key={item.name} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{item.name}</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>{item.trips} penugasan trip</div>
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 800, color: '#d97706' }}>{money.format(item.totalFee)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Daftar Penugasan Kru */}
          <div style={{ background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 14, overflow: 'hidden' }}>
            {filteredCrews.length === 0 ? (
              <div style={{ padding: 30, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                Belum ada catatan gaji tim untuk filter ini.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {filteredCrews.map(c => {
                  const t = tripMap[c.trip_id];
                  const emp = empMap[c.employee_id];
                  return (
                    <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '12px 16px', borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>
                          {emp?.full_name || 'Tim'} · <span style={{ color: '#0369a1' }}>{c.role || 'Kru'}</span>
                        </div>
                        <div style={{ fontSize: 11.5, color: '#64748b' }}>
                          {t ? `${t.trip_code || ''} ${t.trip_name}` : 'Trip tidak ditemukan'}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 13.5, fontWeight: 800, color: '#d97706' }}>{money.format(Number(c.fee || 0))}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteCrew(c.id)}
                          style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 7, color: '#dc2626', padding: 6, cursor: 'pointer', display: 'flex' }}
                          title="Hapus"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: LAPORAN KUARTAL */}
      {activeTab === 'quarterly' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 14, padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Wallet size={16} color={BLUE} /> Ringkasan Laporan {periodLabel}
              </div>
              <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>{periodTotals.tripCount} Trip tercatat</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: '#475569' }}>Total Pemasukan Trip</span>
                <b className={`text-green-600 ${blurCls}`}>{money.format(periodTotals.tripIncome)}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: '#475569' }}>Total Pengeluaran Operasional Trip</span>
                <b className={`text-red-600 ${blurCls}`}>- {money.format(periodTotals.tripExpense)}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: '#475569' }}>Total Gaji / Fee Tim per Trip</span>
                <b className={`text-amber-600 ${blurCls}`}>- {money.format(periodTotals.tripCrewFee)}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: '#475569' }}>Pengeluaran Operasional Kantor (Non-Trip)</span>
                <b className={`text-red-600 ${blurCls}`}>- {money.format(periodTotals.officeExpense)}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#f0f9ff', borderRadius: 10 }}>
                <span style={{ fontWeight: 700, color: '#0c4a6e' }}>Arus Kas Bersih Kuartal</span>
                <b className={`text-base text-sky-700 ${blurCls}`}>{money.format(periodTotals.netCashflow)}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 12, color: '#64748b' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Briefcase size={13} /> Catatan Penggajian Bulanan Tim (Penghasilan Tim):</span>
                <b className={blurCls}>{money.format(periodTotals.monthlyPayroll)}</b>
              </div>
            </div>
          </div>

          {/* Alokasi Laba */}
          <div style={{ background: '#0f172a', color: '#fff', borderRadius: 14, padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <DollarSign size={15} color="#38bdf8" /> Alokasi Pembagian Dana Kuartal
              </span>
              {hideFinance && (
                <span style={{ fontSize: 10.5, background: 'rgba(255,255,255,0.12)', padding: '2px 8px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Lock size={10} /> Khusus Owner
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {[
                { label: 'Kas (40%)', val: periodTotals.allocations.kas, color: '#34d399' },
                { label: 'Bonus Tim (20%)', val: periodTotals.allocations.tim, color: '#60a5fa' },
                { label: 'Owner 1 (15%)', val: periodTotals.allocations.owner1, color: '#c084fc' },
                { label: 'Owner 2 (15%)', val: periodTotals.allocations.owner2, color: '#f472b6' },
                { label: 'Darurat (10%)', val: periodTotals.allocations.darurat, color: '#fbbf24' },
              ].map(a => (
                <div key={a.label} style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 10, padding: '10px 12px' }}>
                  <div style={{ fontSize: 11, color: '#cbd5e1' }}>{a.label}</div>
                  <div className={blurCls} style={{ fontSize: 14, fontWeight: 800, color: a.color, marginTop: 4 }}>{money.format(a.val)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
