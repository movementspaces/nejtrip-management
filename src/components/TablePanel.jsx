import React, { useState, useMemo, useEffect } from 'react';
import { Download, Pencil, Trash2, MessageCircle, FileText, ChevronRight, ChevronDown, Calendar, MapPin, Layers, RotateCcw, SlidersHorizontal, Eye, EyeOff, Printer } from 'lucide-react';
import { displayValue, toWhatsAppUrl, formatMessageNewParticipant, exportStyledExcel } from '../utils.js';

const MONTH_NAMES_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

function getStatusBadgeStyle(value) {
  let bg = '#f3f4f6', color = '#4b5563';
  if (value === 'Isi formulir') { bg = '#eff6ff'; color = '#2563eb'; }
  else if (value === 'DP') { bg = '#fff7ed'; color = '#ea580c'; }
  else if (value === 'Lunas') { bg = '#f0fdf4'; color = '#16a34a'; }
  else if (value === 'Menunggu Refund') { bg = '#fdf4ff'; color = '#c026d3'; }
  else if (value === 'Batal' || value === 'Cancelled') { bg = '#fef2f2'; color = '#dc2626'; }
  else if (value === 'Batal & Refunded') { bg = '#f1f5f9'; color = '#475569'; }
  else if (value === 'Perencanaan') { bg = '#f3f4f6'; color = '#4b5563'; }
  else if (value === 'Terkonfirmasi') { bg = '#eff6ff'; color = '#2563eb'; }
  else if (value === 'Dalam Perjalanan') { bg = '#fef3c7'; color = '#d97706'; }
  else if (value === 'Selesai') { bg = '#dcfce7'; color = '#16a34a'; }
  else if (value === 'Open Trip') { bg = '#e0f2fe'; color = '#0369a1'; }
  else if (value === 'Private Trip') { bg = '#f3e8ff'; color = '#7e22ce'; }
  else if (value === 'Via Pelni') { bg = '#ecfdf5'; color = '#047857'; }
  else if (value === 'Via Fastboat') { bg = '#cffafe'; color = '#0e7490'; }
  else if (value === 'Pesawat') { bg = '#fef3c7'; color = '#b45309'; }
  else if (value === 'Biru') { bg = '#dbeafe'; color = '#1d4ed8'; }
  else if (value === 'Orange') { bg = '#ffedd5'; color = '#c2410c'; }
  else if (value === 'Hijau') { bg = '#dcfce7'; color = '#15803d'; }
  else if (value === 'Merah') { bg = '#fee2e2'; color = '#b91c1c'; }
  else if (value === 'Ungu') { bg = '#f3e8ff'; color = '#7e22ce'; }
  else if (value === 'Pink') { bg = '#fce7f3'; color = '#be185d'; }
  else if (value === 'Kuning') { bg = '#fef9c3'; color = '#a16207'; }
  else if (value === 'Abu') { bg = '#f3f4f6'; color = '#374151'; }
  return { bg, color };
}

// Color mapping for trip tags
const COLOR_MAP = {
  'Biru': { bg: '#eff6ff', hover: '#dbeafe' },
  'Orange': { bg: '#fff7ed', hover: '#ffedd5' },
  'Hijau': { bg: '#f0fdf4', hover: '#dcfce7' },
  'Merah': { bg: '#fef2f2', hover: '#fee2e2' },
  'Ungu': { bg: '#faf5ff', hover: '#f3e8ff' },
  'Pink': { bg: '#fdf2f8', hover: '#fce7f3' },
  'Kuning': { bg: '#fefce8', hover: '#fef9c3' },
  'Abu': { bg: '#f9fafb', hover: '#f3f4f6' },
};

function formatExportCell(col, row, relationOptions) {
  if (col.name === 'mepo_prices' && row.mepo_prices && typeof row.mepo_prices === 'object') {
    return Object.entries(row.mepo_prices)
      .map(([k, v]) => `${k}: Rp ${Number(v || 0).toLocaleString('id-ID')}`)
      .join(' | ');
  }
  return displayValue(col, row[col.name], relationOptions, row);
}

function exportCSV(active, filteredRows, relationOptions) {
  const exportColumns = active.columns.filter(col => !col.computed);
  const headers = ['No', ...exportColumns.map(c => c.label)];
  const currencyCols = [];
  const textCols = [];
  exportColumns.forEach((col, i) => {
    const colIdx = i + 1;
    if (col.type === 'currency') currencyCols.push(colIdx);
    if (['phone', 'id_number', 'booking_ref', 'bank_account', 'refund_account'].includes(col.name)) textCols.push(colIdx);
  });
  const rows = filteredRows.map((row, idx) => [
    idx + 1,
    ...exportColumns.map(col => (
      col.type === 'currency'
        ? Number(row[col.name] || 0)
        : formatExportCell(col, row, relationOptions)
    )),
  ]);
  exportStyledExcel({
    filename: `${active.key}_${new Date().toISOString().split('T')[0]}.xls`,
    sheetName: String(active.label || active.key || 'Data').slice(0, 30),
    title: `LAPORAN ${String(active.title || active.label || active.key).toUpperCase()}`,
    subtitle: `Total Data: ${filteredRows.length}`,
    headers,
    rows,
    currencyCols,
    textCols,
    centerCols: [0],
  });
}

function exportTablePDF(active, filteredRows, relationOptions) {
  const exportColumns = active.columns.filter(col => !col.computed);
  const escHtml = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const title = active.title || active.label || active.key;
  const thHtml = ['No', ...exportColumns.map(c => c.label)].map(h => `<th>${escHtml(h)}</th>`).join('');
  const rowsHtml = filteredRows.map((row, idx) => {
    const cells = [idx + 1, ...exportColumns.map(col => formatExportCell(col, row, relationOptions))];
    return `<tr>${cells.map((c, ci) => `<td style="${ci === 0 ? 'text-align:center;width:28px;' : ''}">${escHtml(c || '-')}</td>`).join('')}</tr>`;
  }).join('');

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Laporan ${escHtml(title)}</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; font-size: 10.5px; line-height: 1.4; margin: 0; }
    h1 { font-size: 16px; margin: 0 0 3px; color: #0f172a; }
    .sub { font-size: 11.5px; color: #0369a1; font-weight: 700; margin-bottom: 12px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 6px; text-align: left; vertical-align: top; }
    th { background: #f1f5f9; font-size: 9.5px; text-transform: uppercase; color: #334155; }
    tr { page-break-inside: avoid; }
  </style>
</head>
<body>
  <h1>Laporan ${escHtml(title)} — Nejtrip</h1>
  <div class="sub">Total Data: ${filteredRows.length} · Dicetak ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
  <table>
    <thead><tr>${thHtml}</tr></thead>
    <tbody>${rowsHtml || `<tr><td colspan="${exportColumns.length + 1}" style="text-align:center;color:#94a3b8;">Belum ada data</td></tr>`}</tbody>
  </table>
</body>
</html>`;
  const win = window.open('', '_blank', 'width=1050,height=720');
  if (!win) return alert('Popup diblokir browser.');
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
}

const s = {
  panel: {
    background: '#fff',
    border: '1px solid var(--color-tailadmin-stroke)',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    maxHeight: 'calc(100dvh - 140px)',
  },
  toolbar: {
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'space-between',
    padding: '14px 16px',
    borderBottom: '1px solid var(--color-tailadmin-stroke)',
    gap: 12,
    flexWrap: 'wrap',
    flexShrink: 0,
  },
  toolbarTitle: { fontSize: 16, fontWeight: 700, margin: 0, color: '#1c2434' },
  toolbarSub: { color: '#64748b', fontSize: 13, margin: '4px 0 0' },
  toolbarRight: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', flex: '1 1 auto', justifyContent: 'flex-end' },
  addBtn: {
    alignItems: 'center',
    background: 'linear-gradient(135deg,#1e9dbf,#27b5d8)',
    border: 0,
    borderRadius: 9,
    boxShadow: '0 2px 8px rgba(30,157,191,.25)',
    color: '#fff',
    display: 'inline-flex',
    fontWeight: 700,
    gap: 6,
    minHeight: 38,
    padding: '0 14px',
    fontSize: 13,
    whiteSpace: 'nowrap',
    transition: 'opacity .15s',
  },
  search: {
    background: '#f9fafb',
    border: '1.5px solid #e5e7eb',
    borderRadius: 9,
    color: '#111827',
    height: 38,
    padding: '0 12px',
    flex: '1 1 160px',
    minWidth: 140,
    maxWidth: 240,
    fontSize: 13,
    outline: 'none',
    fontFamily: 'inherit',
  },
  wrap: { overflowX: 'auto', overflowY: 'auto', flex: 1, minHeight: 0, WebkitOverflowScrolling: 'touch' },
  table: { borderCollapse: 'collapse', width: '100%', minWidth: 1000 },
  th: {
    background: '#f9fafb',
    borderBottom: '1.5px solid #f3f4f6',
    color: '#6b7280',
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: '.06em',
    padding: '12px 18px',
    textAlign: 'left',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
    position: 'sticky',
    top: 0,
    zIndex: 10,
  },
  td: {
    borderBottom: '1px solid #f3f4f6',
    color: '#374151',
    fontSize: 11,
    padding: '12px 18px',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
  },
  actionsCell: { display: 'flex', gap: 6, alignItems: 'center' },
  editBtn: {
    background: '#eff6ff',
    border: 0,
    borderRadius: 7,
    color: '#3b82f6',
    padding: '8px',
    minWidth: 34,
    minHeight: 34,
    transition: 'background .15s',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  deleteBtn: {
    background: '#fef2f2',
    border: 0,
    borderRadius: 7,
    color: '#ef4444',
    padding: '8px',
    minWidth: 34,
    minHeight: 34,
    transition: 'background .15s',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  waBtn: {
    background: '#f0fdf4',
    border: 0,
    borderRadius: 7,
    color: '#16a34a',
    padding: '8px',
    minWidth: 34,
    minHeight: 34,
    transition: 'background .15s',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  invoiceBtn: {
    background: '#fef3c7',
    border: 0,
    borderRadius: 7,
    color: '#92400e',
    padding: '8px',
    minWidth: 34,
    minHeight: 34,
    transition: 'background .15s',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer',
  },
  exportBtn: {
    background: '#fff8f0',
    border: '1.5px solid #fdd8a8',
    borderRadius: 9,
    color: '#a85e00',
    fontSize: 12,
    fontWeight: 600,
    height: 38,
    padding: '0 14px',
    transition: 'background .15s',
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  emptyRow: {
    color: '#9ca3af',
    fontSize: 13,
    padding: '28px 16px',
    textAlign: 'center',
  },
};

export function TablePanel({
  active, activeKey, currentRows, filteredRows,
  loading, query, relationOptions, records,
  onDelete, onEdit, onOpenCreateModal, onQueryChange,
  onShowChatPreview, onSendInvoice,
}) {
  // We no longer color the whole row to keep the UI clean and modern
  const getRowColor = (row) => {
    return null;
  };

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortField, setSortField] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  // Trip-specific filters & grouping
  const [tripCategoryFilter, setTripCategoryFilter] = useState('__all__');
  const [tripTypeFilter, setTripTypeFilter] = useState('__all__');
  const [tripStatusFilter, setTripStatusFilter] = useState('__all__');
  const [tripMonthFilter, setTripMonthFilter] = useState('__all__');
  const [tripGroupBy, setTripGroupBy] = useState('month'); // 'month' | 'category' | 'status' | 'none'
  const [collapsedTripGroups, setCollapsedTripGroups] = useState(new Set());
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [hidePastTrips, setHidePastTrips] = useState(true);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    setSortField('');
    setTripCategoryFilter('__all__');
    setTripTypeFilter('__all__');
    setTripStatusFilter('__all__');
    setTripMonthFilter('__all__');
    setCollapsedTripGroups(new Set());
    setMobileFiltersOpen(false);
  }, [activeKey]);

  const tripFilterMeta = useMemo(() => {
    if (activeKey !== 'trips') return { categories: [], types: [], statuses: [], months: [] };
    const catCounts = new Map();
    const types = new Set();
    const statuses = new Set();
    const months = new Map();

    (currentRows || []).forEach(r => {
      if (r.trip_category) catCounts.set(r.trip_category, (catCounts.get(r.trip_category) || 0) + 1);
      if (r.trip_type) types.add(r.trip_type);
      if (r.status) statuses.add(r.status);
      if (r.start_date) {
        const d = new Date(r.start_date + 'T00:00:00');
        if (!isNaN(d.getTime())) {
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          const label = `${MONTH_NAMES_ID[d.getMonth()]} ${d.getFullYear()}`;
          months.set(key, label);
        }
      }
    });

    return {
      categories: Array.from(catCounts.entries()),
      types: Array.from(types).sort(),
      statuses: Array.from(statuses),
      months: Array.from(months.entries()).sort((a, b) => a[0].localeCompare(b[0])),
    };
  }, [activeKey, currentRows]);

  const isTripDone = (row) => {
    if (activeKey !== 'trips') return false;
    if (row.status === 'Selesai') return true;
    const refDate = row.end_date || row.start_date;
    if (!refDate) return false;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return refDate < todayStr;
  };

  const pastTripsCount = useMemo(() => {
    if (activeKey !== 'trips') return 0;
    return (filteredRows || []).filter(isTripDone).length;
  }, [activeKey, filteredRows]);

  const effectiveRows = useMemo(() => {
    if (activeKey !== 'trips') return filteredRows;
    return filteredRows.filter(r => {
      if (hidePastTrips && isTripDone(r)) return false;
      if (tripCategoryFilter !== '__all__' && r.trip_category !== tripCategoryFilter) return false;
      if (tripTypeFilter !== '__all__' && r.trip_type !== tripTypeFilter) return false;
      if (tripStatusFilter !== '__all__' && r.status !== tripStatusFilter) return false;
      if (tripMonthFilter !== '__all__') {
        if (!r.start_date) return false;
        const d = new Date(r.start_date + 'T00:00:00');
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (key !== tripMonthFilter) return false;
      }
      return true;
    });
  }, [activeKey, filteredRows, hidePastTrips, tripCategoryFilter, tripTypeFilter, tripStatusFilter, tripMonthFilter]);

  const sortedRows = useMemo(() => {
    if (!sortField) {
      if (activeKey === 'trips') {
        return [...effectiveRows].sort((a, b) => (a.start_date || '').localeCompare(b.start_date || ''));
      }
      return effectiveRows;
    }
    return [...effectiveRows].sort((a, b) => {
      let valA = a[sortField] ?? '';
      let valB = b[sortField] ?? '';
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [effectiveRows, sortField, sortOrder, activeKey]);

  const tripSections = useMemo(() => {
    if (activeKey !== 'trips' || tripGroupBy === 'none') return null;
    const map = new Map();
    sortedRows.forEach(row => {
      let key = 'Lainnya';
      let label = 'Lainnya';
      if (tripGroupBy === 'month') {
        if (row.start_date) {
          const d = new Date(row.start_date + 'T00:00:00');
          if (!isNaN(d.getTime())) {
            key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            label = `${MONTH_NAMES_ID[d.getMonth()]} ${d.getFullYear()}`;
          }
        } else {
          key = 'no-date';
          label = 'Tanggal Belum Diatur';
        }
      } else if (tripGroupBy === 'category') {
        key = row.trip_category || 'Tanpa Kategori';
        label = key;
      } else if (tripGroupBy === 'status') {
        key = row.status || 'Tanpa Status';
        label = key;
      }
      if (!map.has(key)) map.set(key, { key, label, rows: [] });
      map.get(key).rows.push(row);
    });
    const sections = Array.from(map.values());
    if (tripGroupBy === 'month') {
      sections.sort((a, b) => a.key.localeCompare(b.key));
    }
    return sections;
  }, [activeKey, tripGroupBy, sortedRows]);

  const toggleTripGroup = (key) => {
    setCollapsedTripGroups(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const groupedRows = useMemo(() => {
    if (activeKey !== 'participants') {
      return sortedRows.map(row => ({ type: 'single', row }));
    }

    const groups = new Map();
    const result = [];

    sortedRows.forEach(row => {
      const groupId = row.booking_ref || row.group_id;
      // Jangan grupkan jika kode booking kosong atau '-'
      if (!groupId || groupId === '-') {
        result.push({ type: 'single', row });
      } else {
        if (!groups.has(groupId)) {
          const groupObj = { type: 'group', group_id: groupId, rows: [] };
          groups.set(groupId, groupObj);
          result.push(groupObj);
        }
        groups.get(groupId).rows.push(row);
      }
    });

    return result;
  }, [sortedRows, activeKey]);

  const totalPages = Math.max(1, Math.ceil(groupedRows.length / pageSize));
  const validPage = Math.min(currentPage, totalPages);
  const paginatedGroups = groupedRows.slice((validPage - 1) * pageSize, validPage * pageSize);

  const [expandedGroups, setExpandedGroups] = useState(new Set());
  const toggleGroup = (groupId) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  };

  const renderTableRow = (row, index, isChild = false, groupInfo = null) => {
    const doneTrip = isTripDone(row);
    const bgColor = doneTrip
      ? '#f0fdf4'
      : isChild ? '#f8fafc' : (index % 2 === 0 ? '#ffffff' : '#fefbf5');
    const hoverColor = doneTrip ? '#dcfce7' : (isChild ? '#f1f5f9' : '#f3f4f6');
    const isGroupParent = groupInfo?.isParent;
    const isExpanded = groupInfo?.isExpanded;
    const onToggleGroup = groupInfo?.toggleGroup;

    return (
      <tr key={row.id} 
        style={{ 
          background: bgColor,
          opacity: doneTrip ? 0.72 : 1,
          transition: 'background .1s, opacity .15s' 
        }}
        onMouseEnter={e => e.currentTarget.style.background = hoverColor}
        onMouseLeave={e => e.currentTarget.style.background = bgColor}
      >
      {active.columns.slice(0, activeKey === 'participants' ? 8 : 9).map(col => {
        const value = displayValue(col, row[col.name], relationOptions, row);
        
        let content;
        if (activeKey === 'participants' && col.name === 'full_name' && isGroupParent) {
          content = (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', userSelect: 'none' }} onClick={onToggleGroup}>
              {isExpanded ? <ChevronDown size={14} color="#6b7280" /> : <ChevronRight size={14} color="#6b7280" />}
              <span style={{ fontWeight: 700, color: '#111827' }}>{value}</span>
              <span style={{ background: '#e0e7ff', color: '#4338ca', fontSize: 10, padding: '2px 6px', borderRadius: 10, fontWeight: 700 }} title="Satu Rombongan">
                +{groupInfo.childCount} Orang
              </span>
            </div>
          );
        } else if (activeKey === 'participants' && col.name === 'full_name' && isChild) {
          content = (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 20 }}>
              <span style={{ borderLeft: '2px solid #cbd5e1', borderBottom: '2px solid #cbd5e1', height: 12, width: 8, display: 'inline-block', marginBottom: 4 }}></span>
              <span>{value}</span>
            </div>
          );
        } else if (col.name === 'participant_status' || col.name === 'status' || col.name === 'color_tag' || col.name === 'trip_type' || col.name === 'trip_category') {
          const { bg, color } = getStatusBadgeStyle(value);

          content = (
            <span style={{
              backgroundColor: bg,
              color: color,
              padding: '4px 10px',
              borderRadius: '9999px',
              fontSize: '11px',
              fontWeight: '700',
              display: 'inline-block',
              whiteSpace: 'nowrap',
              border: `1px solid ${color}30`
            }}>
              {value || '-'}
            </span>
          );
        } else {
          content = value;
        }

        return (
          <td key={col.name} style={s.td}>
            {content}
          </td>
        );
      })}
      <td style={s.td}>
        <div style={s.actionsCell}>
          <button style={s.editBtn} onClick={() => onEdit(row)} type="button" title="Edit"><Pencil size={14} /></button>
          <button style={s.deleteBtn} onClick={() => onDelete(row)} type="button" title="Hapus"><Trash2 size={14} /></button>
          {activeKey === 'participants' && row.phone && (
            <button style={s.waBtn} type="button"
              onClick={() => {
                let trip = null;
                if (activeKey === 'participants' && row.trip_id && records) {
                  trip = (records.trips || []).find(t => t.id === row.trip_id);
                }
                
                if (trip) {
                  const encodedMessage = formatMessageNewParticipant(row, trip);
                  let normalized = String(row.phone).trim();
                  if (normalized.startsWith('0')) {
                    normalized = '+62' + normalized.substring(1);
                  }
                  if (!normalized.startsWith('+')) {
                    normalized = '+62' + normalized.replace(/[^0-9]/g, '');
                  } else {
                    normalized = '+' + normalized.replace(/[^0-9]/g, '');
                  }
                  const phoneNumber = normalized.replace(/^\+/, '');
                  const waLink = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
                  
                  if (onShowChatPreview) {
                    onShowChatPreview({
                      title: `Pesan untuk ${row.full_name}`,
                      message: encodedMessage,
                      whatsappLink: waLink,
                    });
                  }
                } else {
                  alert('Informasi trip tidak ditemukan untuk peserta ini.');
                }
              }}>
              <MessageCircle size={14} />
            </button>
          )}
          {activeKey === 'participants' && row.phone && row.participant_status && (row.participant_status === 'DP' || row.participant_status === 'Lunas') && (
            <button style={s.invoiceBtn} type="button" title="Kirim Invoice"
              onClick={() => {
                if (onSendInvoice) {
                  onSendInvoice(row);
                }
              }}>
              <FileText size={14} />
            </button>
          )}
        </div>
      </td>
      </tr>
    );
  };

  const hasActiveTripFilters =
    activeKey === 'trips' &&
    (tripCategoryFilter !== '__all__' ||
      tripTypeFilter !== '__all__' ||
      tripStatusFilter !== '__all__' ||
      tripMonthFilter !== '__all__');

  const renderTripMobileCard = (row) => {
    const doneTrip = isTripDone(row);
    const statusBadge = getStatusBadgeStyle(row.status);
    const catBadge = getStatusBadgeStyle(row.trip_category);
    const typeBadge = getStatusBadgeStyle(row.trip_type);
    const startCol = active.columns.find(c => c.name === 'start_date');
    const endCol = active.columns.find(c => c.name === 'end_date');
    const startText = startCol ? displayValue(startCol, row.start_date, relationOptions, row) : row.start_date;
    const endText = endCol ? displayValue(endCol, row.end_date, relationOptions, row) : row.end_date;

    return (
      <div
        key={row.id}
        style={{
          background: doneTrip ? '#f0fdf4' : '#fff',
          border: doneTrip ? '1px solid #bbf7d0' : '1px solid #e2e8f0',
          borderRadius: 12,
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          opacity: doneTrip ? 0.78 : 1,
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#1e9dbf', letterSpacing: '.03em' }}>
              {row.trip_code || '-'}
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginTop: 2 }}>
              {row.trip_name || 'Unnamed Trip'}
            </div>
          </div>
          <span style={{
            backgroundColor: statusBadge.bg,
            color: statusBadge.color,
            border: `1px solid ${statusBadge.color}30`,
            padding: '3px 9px',
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}>
            {row.status || 'Perencanaan'}
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {row.trip_category && (
            <span style={{
              backgroundColor: catBadge.bg, color: catBadge.color, border: `1px solid ${catBadge.color}30`,
              padding: '3px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700,
            }}>
              {row.trip_category}
            </span>
          )}
          {row.trip_type && row.trip_type !== row.trip_category && (
            <span style={{
              backgroundColor: typeBadge.bg, color: typeBadge.color, border: `1px solid ${typeBadge.color}30`,
              padding: '3px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700,
            }}>
              {row.trip_type}
            </span>
          )}
          {row.duration && (
            <span style={{
              backgroundColor: '#f1f5f9', color: '#334155',
              padding: '3px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700,
            }}>
              {row.duration}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#475569' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Calendar size={13} color="#64748b" />
            <span>{startText || '-'} — {endText || '-'}</span>
          </div>
          {row.meeting_point && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
              <MapPin size={13} color="#64748b" style={{ marginTop: 2, flexShrink: 0 }} />
              <span style={{ lineHeight: 1.4 }}>{row.meeting_point}</span>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 6, borderTop: '1px solid #f1f5f9' }}>
          <button style={{ ...s.editBtn, padding: '7px 12px', gap: 5, fontSize: 12, fontWeight: 600 }} onClick={() => onEdit(row)} type="button">
            <Pencil size={13} /> Edit
          </button>
          <button style={{ ...s.deleteBtn, padding: '7px 12px', gap: 5, fontSize: 12, fontWeight: 600 }} onClick={() => onDelete(row)} type="button">
            <Trash2 size={13} /> Hapus
          </button>
        </div>
      </div>
    );
  };

  const activeFilterCount =
    (activeKey === 'trips'
      ? (tripTypeFilter !== '__all__' ? 1 : 0) +
        (tripStatusFilter !== '__all__' ? 1 : 0) +
        (tripMonthFilter !== '__all__' ? 1 : 0)
      : 0) + (sortField ? 1 : 0);

  return (
    <section style={{ ...s.panel, maxHeight: isMobile ? 'none' : s.panel.maxHeight }}>
      {isMobile ? (
        <>
          {/* Compact Mobile Toolbar */}
          <div style={{
            padding: '12px 14px',
            borderBottom: '1px solid var(--color-tailadmin-stroke)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ minWidth: 0 }}>
                <h2 style={{ ...s.toolbarTitle, fontSize: 15 }}>Data {active.label}</h2>
                <p style={{ ...s.toolbarSub, fontSize: 12, marginTop: 2 }}>{effectiveRows.length} dari {currentRows.length} record</p>
              </div>
              <button style={{ ...s.addBtn, minHeight: 36, padding: '0 12px', fontSize: 12 }} onClick={onOpenCreateModal} type="button">
                + Tambah
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                style={{ ...s.search, flex: 1, minWidth: 0, maxWidth: 'none', height: 36 }}
                value={query}
                onChange={e => onQueryChange(e.target.value)}
                placeholder={`Cari ${active.label.toLowerCase()}…`}
                type="search"
              />
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(v => !v)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  height: 36,
                  padding: '0 10px',
                  borderRadius: 9,
                  fontSize: 12,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  border: mobileFiltersOpen || activeFilterCount > 0 ? '1.5px solid #1e9dbf' : '1.5px solid #e5e7eb',
                  background: mobileFiltersOpen || activeFilterCount > 0 ? '#e0f2fe' : '#f9fafb',
                  color: mobileFiltersOpen || activeFilterCount > 0 ? '#0369a1' : '#374151',
                }}
              >
                <SlidersHorizontal size={14} />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span style={{
                    background: '#0284c7', color: '#fff', borderRadius: 999,
                    fontSize: 10, fontWeight: 700, padding: '1px 6px', lineHeight: 1.3,
                  }}>
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <button
                style={{ ...s.exportBtn, height: 36, padding: '0 10px' }}
                onClick={() => exportCSV(active, effectiveRows, relationOptions)}
                type="button"
                title={`Export ${active.label} ke Excel`}
                aria-label="Export Excel"
              >
                <Download size={15} />
              </button>
              <button
                style={{ ...s.exportBtn, height: 36, padding: '0 10px', background: '#eff6ff', borderColor: '#bfdbfe', color: '#1d4ed8' }}
                onClick={() => exportTablePDF(active, effectiveRows, relationOptions)}
                type="button"
                title={`Cetak / PDF ${active.label}`}
                aria-label="Export PDF"
              >
                <Printer size={15} />
              </button>
            </div>
          </div>

          {/* Single-row scrollable Category Pills for Trips */}
          {activeKey === 'trips' && (
            <div
              className="scrollbar-none"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '10px 14px',
                overflowX: 'auto',
                WebkitOverflowScrolling: 'touch',
                background: '#f8fafc',
                borderBottom: '1px solid var(--color-tailadmin-stroke)',
              }}
            >
              <button
                type="button"
                onClick={() => { setTripCategoryFilter('__all__'); setCurrentPage(1); }}
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  border: tripCategoryFilter === '__all__' ? '1px solid #0284c7' : '1px solid #e2e8f0',
                  background: tripCategoryFilter === '__all__' ? '#0284c7' : '#fff',
                  color: tripCategoryFilter === '__all__' ? '#fff' : '#475569',
                }}
              >
                Semua ({filteredRows.length})
              </button>
              {tripFilterMeta.categories.map(([cat, count]) => {
                const activePill = tripCategoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => { setTripCategoryFilter(cat); setCurrentPage(1); }}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      border: activePill ? '1px solid #0284c7' : '1px solid #e2e8f0',
                      background: activePill ? '#0284c7' : '#fff',
                      color: activePill ? '#fff' : '#475569',
                    }}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
              {pastTripsCount > 0 && (
                <button
                  type="button"
                  onClick={() => { setHidePastTrips(v => !v); setCurrentPage(1); }}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    border: hidePastTrips ? '1px solid #cbd5e1' : '1px solid #16a34a',
                    background: hidePastTrips ? '#fff' : '#f0fdf4',
                    color: hidePastTrips ? '#475569' : '#15803d',
                  }}
                >
                  {hidePastTrips ? <Eye size={13} /> : <EyeOff size={13} />}
                  {hidePastTrips ? `Trip Lewat (${pastTripsCount})` : `Sembunyikan Lewat (${pastTripsCount})`}
                </button>
              )}
            </div>
          )}

          {/* Collapsible Mobile Filter & Grouping Drawer */}
          {mobileFiltersOpen && (
            <div style={{
              padding: '12px 14px',
              background: '#f8fafc',
              borderBottom: '1px solid var(--color-tailadmin-stroke)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}>
              {activeKey === 'trips' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '.04em' }}>
                      Kelompokkan
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
                      {[
                        { id: 'month', label: 'Per Bulan' },
                        { id: 'category', label: 'Per Kategori' },
                        { id: 'status', label: 'Per Status' },
                        { id: 'none', label: 'Tanpa Grup' },
                      ].map(opt => {
                        const activeOpt = tripGroupBy === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => { setTripGroupBy(opt.id); setCollapsedTripGroups(new Set()); }}
                            style={{
                              padding: '7px 10px',
                              borderRadius: 8,
                              fontSize: 12,
                              fontWeight: 600,
                              border: activeOpt ? '1.5px solid #1e9dbf' : '1px solid #e2e8f0',
                              background: activeOpt ? '#e0f2fe' : '#fff',
                              color: activeOpt ? '#0369a1' : '#475569',
                            }}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <select
                      value={tripMonthFilter}
                      onChange={e => { setTripMonthFilter(e.target.value); setCurrentPage(1); }}
                      style={{ ...s.search, maxWidth: 'none', height: 36, fontSize: 12, background: '#fff' }}
                    >
                      <option value="__all__">Semua Bulan</option>
                      {tripFilterMeta.months.map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>

                    <select
                      value={tripTypeFilter}
                      onChange={e => { setTripTypeFilter(e.target.value); setCurrentPage(1); }}
                      style={{ ...s.search, maxWidth: 'none', height: 36, fontSize: 12, background: '#fff' }}
                    >
                      <option value="__all__">Semua Jenis</option>
                      {tripFilterMeta.types.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: activeKey === 'trips' ? '1fr 1fr' : '1fr', gap: 8 }}>
                {activeKey === 'trips' && (
                  <select
                    value={tripStatusFilter}
                    onChange={e => { setTripStatusFilter(e.target.value); setCurrentPage(1); }}
                    style={{ ...s.search, maxWidth: 'none', height: 36, fontSize: 12, background: '#fff' }}
                  >
                    <option value="__all__">Semua Status</option>
                    {tripFilterMeta.statuses.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                )}

                <select
                  value={sortField}
                  onChange={(e) => { setSortField(e.target.value); setCurrentPage(1); }}
                  style={{ ...s.search, maxWidth: 'none', height: 36, fontSize: 12, background: '#fff' }}
                >
                  <option value="">Urutkan (Default)</option>
                  {active.columns.slice(0, activeKey === 'participants' ? 8 : 9).map(col => (
                    <option key={col.name} value={col.name}>{col.label}</option>
                  ))}
                </select>
              </div>

              {(hasActiveTripFilters || sortField) && (
                <button
                  type="button"
                  onClick={() => {
                    setTripCategoryFilter('__all__');
                    setTripTypeFilter('__all__');
                    setTripStatusFilter('__all__');
                    setTripMonthFilter('__all__');
                    setSortField('');
                    setCurrentPage(1);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '8px 12px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    background: '#fee2e2',
                    color: '#b91c1c',
                    border: '1px solid #fecaca',
                  }}
                >
                  <RotateCcw size={13} /> Reset Semua Filter
                </button>
              )}
            </div>
          )}
        </>
      ) : (
      <>
      <div style={s.toolbar}>
        <div>
          <h2 style={s.toolbarTitle}>Data {active.label}</h2>
          <p style={s.toolbarSub}>{effectiveRows.length} dari {currentRows.length} record</p>
        </div>
        <div style={s.toolbarRight}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <select
              value={sortField}
              onChange={(e) => {
                setSortField(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                background: '#f9fafb',
                border: '1.5px solid #e5e7eb',
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 12,
                color: '#374151',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              <option value="">Urutkan (Default)</option>
              {active.columns.slice(0, activeKey === 'participants' ? 8 : 9).map(col => (
                <option key={col.name} value={col.name}>{col.label}</option>
              ))}
            </select>
            {sortField && (
              <button
                type="button"
                onClick={() => setSortOrder(o => o === 'asc' ? 'desc' : 'asc')}
                title={sortOrder === 'asc' ? 'Urutan: Naik (A-Z / 0-9)' : 'Urutan: Turun (Z-A / 9-0)'}
                style={{
                  background: '#eff6ff',
                  border: '1.5px solid #bfdbfe',
                  borderRadius: 8,
                  padding: '6px 10px',
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#1d4ed8',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                {sortOrder === 'asc' ? '↑ A-Z' : '↓ Z-A'}
              </button>
            )}
          </div>
          <button style={s.addBtn} onClick={onOpenCreateModal} type="button">
            + Tambah Data
          </button>
          <input
            style={s.search}
            value={query}
            onChange={e => onQueryChange(e.target.value)}
            placeholder="Cari data…"
            type="search"
          />
          <button
            style={s.exportBtn}
            onClick={() => exportCSV(active, effectiveRows, relationOptions)}
            type="button"
            title={`Export ${active.label} ke Excel (.csv)`}
          >
            <Download size={15} /> Excel
          </button>
          <button
            style={{ ...s.exportBtn, background: '#eff6ff', borderColor: '#bfdbfe', color: '#1d4ed8' }}
            onClick={() => exportTablePDF(active, effectiveRows, relationOptions)}
            type="button"
            title={`Cetak / Simpan PDF ${active.label}`}
          >
            <Printer size={15} /> PDF
          </button>
        </div>
      </div>

      {/* Desktop Trip Filter & Grouping Bar */}
      {activeKey === 'trips' && (
        <div style={{
          padding: '12px 16px',
          background: '#f8fafc',
          borderBottom: '1px solid var(--color-tailadmin-stroke)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          flexShrink: 0,
        }}>
          {/* Row 1: Category Pills + Grouping Selector */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                onClick={() => { setTripCategoryFilter('__all__'); setCurrentPage(1); }}
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                  border: tripCategoryFilter === '__all__' ? '1px solid #0284c7' : '1px solid #e2e8f0',
                  background: tripCategoryFilter === '__all__' ? '#0284c7' : '#fff',
                  color: tripCategoryFilter === '__all__' ? '#fff' : '#475569',
                }}
              >
                Semua ({filteredRows.length})
              </button>
              {tripFilterMeta.categories.map(([cat, count]) => {
                const activePill = tripCategoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => { setTripCategoryFilter(cat); setCurrentPage(1); }}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 700,
                      border: activePill ? '1px solid #0284c7' : '1px solid #e2e8f0',
                      background: activePill ? '#0284c7' : '#fff',
                      color: activePill ? '#fff' : '#475569',
                    }}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
              {pastTripsCount > 0 && (
                <button
                  type="button"
                  onClick={() => { setHidePastTrips(v => !v); setCurrentPage(1); }}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    border: hidePastTrips ? '1px solid #cbd5e1' : '1px solid #16a34a',
                    background: hidePastTrips ? '#fff' : '#f0fdf4',
                    color: hidePastTrips ? '#475569' : '#15803d',
                  }}
                >
                  {hidePastTrips ? <Eye size={13} /> : <EyeOff size={13} />}
                  {hidePastTrips ? `Trip Lewat (${pastTripsCount})` : `Sembunyikan Lewat (${pastTripsCount})`}
                </button>
              )}
            </div>

            {/* Grouping selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Layers size={14} /> Grup:
              </span>
              {[
                { id: 'month', label: 'Per Bulan' },
                { id: 'category', label: 'Per Kategori' },
                { id: 'status', label: 'Per Status' },
                { id: 'none', label: 'Tanpa Grup' },
              ].map(opt => {
                const activeOpt = tripGroupBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => { setTripGroupBy(opt.id); setCollapsedTripGroups(new Set()); }}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 600,
                      border: activeOpt ? '1px solid #1e9dbf' : '1px solid #e2e8f0',
                      background: activeOpt ? '#e0f2fe' : '#fff',
                      color: activeOpt ? '#0369a1' : '#475569',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Dropdown Filters */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <select
              value={tripMonthFilter}
              onChange={e => { setTripMonthFilter(e.target.value); setCurrentPage(1); }}
              style={{ ...s.search, flex: '1 1 150px', maxWidth: 200, height: 34, fontSize: 12, background: '#fff' }}
            >
              <option value="__all__">Semua Bulan</option>
              {tripFilterMeta.months.map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>

            <select
              value={tripTypeFilter}
              onChange={e => { setTripTypeFilter(e.target.value); setCurrentPage(1); }}
              style={{ ...s.search, flex: '1 1 140px', maxWidth: 180, height: 34, fontSize: 12, background: '#fff' }}
            >
              <option value="__all__">Semua Jenis Trip</option>
              {tripFilterMeta.types.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <select
              value={tripStatusFilter}
              onChange={e => { setTripStatusFilter(e.target.value); setCurrentPage(1); }}
              style={{ ...s.search, flex: '1 1 140px', maxWidth: 180, height: 34, fontSize: 12, background: '#fff' }}
            >
              <option value="__all__">Semua Status</option>
              {tripFilterMeta.statuses.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>

            {hasActiveTripFilters && (
              <button
                type="button"
                onClick={() => {
                  setTripCategoryFilter('__all__');
                  setTripTypeFilter('__all__');
                  setTripStatusFilter('__all__');
                  setTripMonthFilter('__all__');
                  setCurrentPage(1);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '6px 10px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  background: '#fee2e2',
                  color: '#b91c1c',
                  border: '1px solid #fecaca',
                }}
              >
                <RotateCcw size={13} /> Reset Filter
              </button>
            )}
          </div>
        </div>
      )}
      </>
      )}

      {activeKey === 'trips' && isMobile ? (
        <div style={{ ...s.wrap, padding: 12, background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {!effectiveRows.length ? (
            <div style={s.emptyRow}>{loading ? 'Memuat data…' : 'Belum ada data trip yang cocok.'}</div>
          ) : tripSections ? (
            tripSections.map(sec => {
              const isCollapsed = collapsedTripGroups.has(sec.key);
              return (
                <div key={sec.key} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => toggleTripGroup(sec.key)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      background: '#e2e8f0',
                      borderRadius: 10,
                      border: 0,
                      color: '#0f172a',
                      fontWeight: 700,
                      fontSize: 13,
                      width: '100%',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                      {sec.label}
                    </span>
                    <span style={{ background: '#fff', color: '#0369a1', padding: '2px 8px', borderRadius: 999, fontSize: 11 }}>
                      {sec.rows.length} trip
                    </span>
                  </button>
                  {!isCollapsed && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {sec.rows.map(row => renderTripMobileCard(row))}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {paginatedGroups.map(item => renderTripMobileCard(item.row))}
            </div>
          )}
        </div>
      ) : (
      <div style={s.wrap}>
        <table style={s.table}>
          <thead>
            <tr>
              {/* Show 8 columns for participants, 9 for others */}
              {active.columns.slice(0, activeKey === 'participants' ? 8 : 9).map(col => (
                <th
                  key={col.name}
                  style={{ ...s.th, cursor: 'pointer', userSelect: 'none' }}
                  onClick={() => {
                    if (sortField === col.name) {
                      if (sortOrder === 'asc') setSortOrder('desc');
                      else setSortField('');
                    } else {
                      setSortField(col.name);
                      setSortOrder('asc');
                    }
                    setCurrentPage(1);
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>{col.label}</span>
                    {sortField === col.name && (
                      <span style={{ color: '#1e9dbf', fontWeight: 'bold' }}>
                        {sortOrder === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              <th style={s.th}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {tripSections ? (
              tripSections.map(sec => {
                const isCollapsed = collapsedTripGroups.has(sec.key);
                return (
                  <React.Fragment key={sec.key}>
                    <tr
                      onClick={() => toggleTripGroup(sec.key)}
                      style={{ background: '#f1f5f9', cursor: 'pointer', borderTop: '1.5px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}
                    >
                      <td colSpan={active.columns.slice(0, 9).length + 1} style={{ padding: '10px 18px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13, color: '#0f172a' }}>
                            {isCollapsed ? <ChevronRight size={16} color="#475569" /> : <ChevronDown size={16} color="#475569" />}
                            <span>{sec.label}</span>
                            <span style={{
                              background: '#e0f2fe', color: '#0369a1', fontSize: 11,
                              padding: '2px 8px', borderRadius: 999, fontWeight: 700,
                            }}>
                              {sec.rows.length} trip
                            </span>
                          </div>
                        </div>
                      </td>
                    </tr>
                    {!isCollapsed && sec.rows.map((row, idx) => renderTableRow(row, idx))}
                  </React.Fragment>
                );
              })
            ) : paginatedGroups.map((item, index) => {
              if (item.type === 'single') {
                return renderTableRow(item.row, index);
              } else {
                const isExpanded = expandedGroups.has(item.group_id);
                // Pastikan pendaftar utama berada di atas (memiliki kontak atau id terkecil)
                const sortedRows = [...item.rows].sort((a, b) => {
                  const aHasContact = (a.phone || a.email) ? 1 : 0;
                  const bHasContact = (b.phone || b.email) ? 1 : 0;
                  if (aHasContact !== bHasContact) return bHasContact - aHasContact;
                  return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
                });
                
                const mainRow = sortedRows[0];
                const children = sortedRows.slice(1);
                
                return (
                  <React.Fragment key={item.group_id}>
                    {renderTableRow(mainRow, index, false, { 
                      isParent: true, 
                      isExpanded, 
                      childCount: children.length, 
                      toggleGroup: () => toggleGroup(item.group_id) 
                    })}
                    {isExpanded && children.map((childRow, cIdx) => (
                      renderTableRow(childRow, index, true) // Pass index of parent for uniform color? Or just let isChild logic handle it
                    ))}
                  </React.Fragment>
                );
              }
            })}
            {!effectiveRows.length && (
              <tr>
                <td style={s.emptyRow} colSpan={(activeKey === 'participants' ? 8 : 9) + 1}>
                  {loading ? 'Memuat data…' : 'Belum ada data.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      )}

      {/* Pagination Footer (hidden when trips are grouped into sections) */}
      {effectiveRows.length > 0 && !tripSections && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 20px',
          borderTop: '1.5px solid #f3f4f6',
          background: '#fff',
          flexWrap: 'wrap',
          gap: 12,
          fontSize: 13,
          color: '#4b5563',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ whiteSpace: 'nowrap' }}>
              Menampilkan {Math.min(effectiveRows.length, (validPage - 1) * pageSize + 1)} - {Math.min(effectiveRows.length, validPage * pageSize)} dari {effectiveRows.length} data
            </span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              style={{
                background: '#f9fafb',
                border: '1.5px solid #e5e7eb',
                borderRadius: 6,
                padding: '4px 8px',
                fontSize: 12,
                color: '#111827',
                cursor: 'pointer',
              }}
            >
              <option value={10}>10 / hal</option>
              <option value={15}>15 / hal</option>
              <option value={30}>30 / hal</option>
              <option value={50}>50 / hal</option>
              <option value={10000}>Semua</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={validPage <= 1}
              style={{
                background: validPage <= 1 ? '#f3f4f6' : '#fff',
                border: '1px solid #d1d5db',
                borderRadius: 6,
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 600,
                color: validPage <= 1 ? '#9ca3af' : '#374151',
                cursor: validPage <= 1 ? 'not-allowed' : 'pointer',
              }}
              type="button"
            >
              Sebelumnya
            </button>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#111827', padding: '0 4px' }}>
              Hal {validPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={validPage >= totalPages}
              style={{
                background: validPage >= totalPages ? '#f3f4f6' : '#fff',
                border: '1px solid #d1d5db',
                borderRadius: 6,
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 600,
                color: validPage >= totalPages ? '#9ca3af' : '#374151',
                cursor: validPage >= totalPages ? 'not-allowed' : 'pointer',
              }}
              type="button"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
