import fs from 'fs';

let content = fs.readFileSync('src/components/ParticipantsPanel.jsx', 'utf-8');

// Update props
content = content.replace(
  /export function ParticipantsPanel\(\{ active, participants, trips, query, onQueryChange, onOpenCreateModal, onDelete, onDeleteMany, onEdit, activeColumns, relationOptions, onShowChatPreview, onSendInvoice, onAddGroup, toggleSelection, selectedIds, selectAll, sortConfig, onSort, getUniqueExpenses \}\) \{/,
  'export function ParticipantsPanel({ active, participants, trips, query, onQueryChange, onOpenCreateModal, onDelete, onDeleteMany, onEdit, activeColumns, relationOptions, onShowChatPreview, onSendInvoice, onProcessRefund, onAddGroup, toggleSelection, selectedIds, selectAll, sortConfig, onSort, getUniqueExpenses }) {'
);

// Add the expanded row right after the action buttons row in ListView
const refundHtmlStr = `
                  {row.participant_status === 'Menunggu Refund' && (
                    <tr style={{ background: '#fffbeb', borderBottom: '1px solid #fde68a' }}>
                      <td colSpan={activeColumns.length + 2} style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
                          <div style={{ color: '#b45309', fontWeight: 600, fontSize: '13px' }}>
                            <i data-lucide="alert-circle" style={{width: 14, height: 14, display: 'inline-block', verticalAlign: '-2px', marginRight: 4}}></i> 
                            Pengajuan Refund:
                          </div>
                          <div style={{ background: 'white', border: '1px solid #fcd34d', borderRadius: '6px', padding: '6px 12px', fontSize: '13px', color: '#451a03', flex: 1, minWidth: '250px' }}>
                            Bank: <b style={{color: '#92400e'}}>{row.refund_bank || '-'}</b> &nbsp;|&nbsp; 
                            Rek: <b style={{color: '#92400e'}}>{row.refund_account || '-'}</b> &nbsp;|&nbsp; 
                            A.n: <b style={{color: '#92400e'}}>{row.refund_name || '-'}</b>
                          </div>
                          {row.refund_account && (
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(row.refund_account);
                                alert('Nomor rekening berhasil disalin!');
                              }} 
                              style={{ padding: '6px 12px', background: 'white', border: '1px solid #d97706', borderRadius: '6px', color: '#d97706', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                            >
                              Copy Rekening
                            </button>
                          )}
                          <button 
                            onClick={() => onProcessRefund && onProcessRefund(row)} 
                            style={{ padding: '6px 12px', background: '#d97706', border: 'none', borderRadius: '6px', color: 'white', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                          >
                            Tandai Selesai (Refunded)
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
`;

content = content.replace(
  /                  <\/td>\n                <\/tr>\n                  \);\n                \}\)\;\n              \}\)\(\)\}/g,
  `                  </td>\n                </tr>\n${refundHtmlStr}                  );\n                });\n              })()}`
);

// Do the same for GridView (Cards)
// Around line 603, after the status badge.
const cardRefundHtmlStr = `
                {row.participant_status === 'Menunggu Refund' && (
                  <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '12px', marginTop: '12px', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ color: '#b45309', fontWeight: 600 }}>
                      <i data-lucide="alert-circle" style={{width: 14, height: 14, display: 'inline-block', verticalAlign: '-2px', marginRight: 4}}></i> 
                      Pengajuan Refund:
                    </div>
                    <div style={{ background: 'white', borderRadius: '4px', padding: '8px', color: '#451a03' }}>
                      <div style={{marginBottom: 4}}>Bank: <b>{row.refund_bank || '-'}</b></div>
                      <div style={{marginBottom: 4}}>Rek: <b>{row.refund_account || '-'}</b></div>
                      <div>A.n: <b>{row.refund_name || '-'}</b></div>
                    </div>
                    <div style={{display: 'flex', gap: '8px', marginTop: '4px'}}>
                      {row.refund_account && (
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(row.refund_account);
                            alert('Nomor rekening disalin!');
                          }} 
                          style={{ flex: 1, padding: '8px', background: 'white', border: '1px solid #d97706', borderRadius: '6px', color: '#d97706', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Copy
                        </button>
                      )}
                      <button 
                        onClick={() => onProcessRefund && onProcessRefund(row)} 
                        style={{ flex: 1, padding: '8px', background: '#d97706', border: 'none', borderRadius: '6px', color: 'white', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Selesai
                      </button>
                    </div>
                  </div>
                )}
`;

content = content.replace(
  /                  <div style={{ fontSize: 13, color: '#4b5563', flex: 1 }}>\n                    <span style={{ fontWeight: 600, color: '#111827' }}>\{value \|\| '-'\}<\/span>\n                  <\/div>\n                <\/div>\n              \);\n            \}\)}/,
  `                  <div style={{ fontSize: 13, color: '#4b5563', flex: 1 }}>\n                    <span style={{ fontWeight: 600, color: '#111827' }}>{value || '-'}</span>\n                  </div>\n                </div>\n              );\n            })}\n${cardRefundHtmlStr}`
);

fs.writeFileSync('src/components/ParticipantsPanel.jsx', content);
console.log('done');
