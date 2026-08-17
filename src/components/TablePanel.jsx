import React, { useState, useMemo } from 'react';
import { Download, Pencil, Trash2, MessageCircle, FileText, ChevronRight, ChevronDown } from 'lucide-react';
import { displayValue, toWhatsAppUrl, formatMessageNewParticipant } from '../utils.js';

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

function exportCSV(active, filteredRows, relationOptions) {
  // Filter out computed columns from export
  const exportColumns = active.columns.filter(col => !col.computed);
  const headers = exportColumns.map(c => c.label).join(',');
  const rows = filteredRows.map(row =>
    exportColumns.map(col => {
      const v = displayValue(col, row[col.name], relationOptions, row);
      return `"${String(v).replace(/"/g, '""')}"`;
    }).join(',')
  );
  const csv = [headers, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${active.key}_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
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
    maxHeight: 'calc(100vh - 120px)',
  },
  toolbar: {
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'space-between',
    padding: '20px 24px',
    borderBottom: '1px solid var(--color-tailadmin-stroke)',
    gap: 12,
    flexWrap: 'wrap',
    flexShrink: 0,
  },
  toolbarTitle: { fontSize: 16, fontWeight: 700, margin: 0, color: '#1c2434' },
  toolbarSub: { color: '#64748b', fontSize: 13, margin: '4px 0 0' },
  toolbarRight: { display: 'flex', alignItems: 'center', gap: 12 },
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
    padding: '0 16px',
    fontSize: 13,
    transition: 'opacity .15s',
  },
  search: {
    background: '#f9fafb',
    border: '1.5px solid #e5e7eb',
    borderRadius: 9,
    color: '#111827',
    height: 38,
    padding: '0 12px',
    width: 200,
    fontSize: 13,
    outline: 'none',
    fontFamily: 'inherit',
  },
  wrap: { overflowX: 'auto', overflowY: 'auto', flex: 1, minHeight: 0 },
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
    padding: '6px',
    transition: 'background .15s',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  deleteBtn: {
    background: '#fef2f2',
    border: 0,
    borderRadius: 7,
    color: '#ef4444',
    padding: '6px',
    transition: 'background .15s',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  waBtn: {
    background: '#f0fdf4',
    border: 0,
    borderRadius: 7,
    color: '#16a34a',
    padding: '6px',
    transition: 'background .15s',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  invoiceBtn: {
    background: '#fef3c7',
    border: 0,
    borderRadius: 7,
    color: '#92400e',
    padding: '6px',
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

  const sortedRows = useMemo(() => {
    if (!sortField) return filteredRows;
    return [...filteredRows].sort((a, b) => {
      let valA = a[sortField] ?? '';
      let valB = b[sortField] ?? '';
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredRows, sortField, sortOrder]);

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
    const bgColor = isChild ? '#f8fafc' : (index % 2 === 0 ? '#ffffff' : '#fefbf5');
    const hoverColor = isChild ? '#f1f5f9' : '#f3f4f6';
    const isGroupParent = groupInfo?.isParent;
    const isExpanded = groupInfo?.isExpanded;
    const onToggleGroup = groupInfo?.toggleGroup;

    return (
      <tr key={row.id} 
        style={{ 
          background: bgColor,
          transition: 'background .1s' 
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
          
          // Trip Category
          else if (value === 'Open Trip') { bg = '#e0f2fe'; color = '#0369a1'; }
          else if (value === 'Private Trip') { bg = '#f3e8ff'; color = '#7e22ce'; }
          
          // Trip Type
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

  return (
    <section style={s.panel}>
      <div style={s.toolbar}>
        <div>
          <h2 style={s.toolbarTitle}>Data {active.label}</h2>
          <p style={s.toolbarSub}>{filteredRows.length} dari {currentRows.length} record</p>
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
            onClick={() => exportCSV(active, filteredRows, relationOptions)}
            type="button"
            title={`Export ${active.label} ke CSV`}
          >
            <Download size={16} /> Export
          </button>
        </div>
      </div>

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
            {paginatedGroups.map((item, index) => {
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
            {!filteredRows.length && (
              <tr>
                <td style={s.emptyRow} colSpan={(activeKey === 'participants' ? 8 : 9) + 1}>
                  {loading ? 'Memuat data…' : 'Belum ada data.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {filteredRows.length > 0 && (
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
              Menampilkan {Math.min(filteredRows.length, (validPage - 1) * pageSize + 1)} - {Math.min(filteredRows.length, validPage * pageSize)} dari {filteredRows.length} data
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
