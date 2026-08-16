import React from 'react';
import { X } from 'lucide-react';
import { Input } from './Input.jsx';
import { money } from '../config.js';

const s = {
  overlay: {
    alignItems: 'center',
    background: 'rgba(0,0,0,0.45)',
    backdropFilter: 'blur(4px)',
    bottom: 0, left: 0, right: 0, top: 0,
    display: 'flex',
    justifyContent: 'center',
    padding: 24,
    position: 'fixed',
    zIndex: 50,
  },
  modal: {
    background: '#fff',
    borderRadius: 20,
    boxShadow: '0 24px 80px rgba(0,0,0,.18)',
    display: 'flex',
    flexDirection: 'column',
    maxHeight: '95vh',
    maxWidth: 680,
    minWidth: 320,
    width: '100%',
    overflow: 'visible',
  },
  header: {
    alignItems: 'center',
    borderBottom: '1.5px solid #f3f4f6',
    display: 'flex',
    flexShrink: 0,
    justifyContent: 'space-between',
    padding: '18px 24px',
  },
  headerTitle: { fontSize: 16, fontWeight: 700, margin: 0, color: '#111827' },
  closeBtn: {
    alignItems: 'center',
    background: '#f3f4f6',
    border: 0,
    borderRadius: 8,
    color: '#6b7280',
    display: 'flex',
    fontSize: 18,
    height: 32,
    justifyContent: 'center',
    lineHeight: 1,
    width: 32,
    transition: 'background .15s',
  },
  body: { flex: 1, overflow: 'visible', padding: '0 24px', display: 'flex', flexDirection: 'column', minHeight: 0 },
  bodyScroll: { overflowY: 'auto', overflowX: 'hidden', maxHeight: '60vh' },
  tripSummary: null, // unused
  footer: {
    alignItems: 'center',
    borderTop: '1.5px solid #f3f4f6',
    display: 'flex',
    flexShrink: 0,
    gap: 10,
    justifyContent: 'flex-end',
    padding: '14px 24px 20px',
  },
  cancelBtn: {
    background: '#fff',
    border: '1.5px solid #e5e7eb',
    borderRadius: 9,
    color: '#374151',
    fontWeight: 600,
    minHeight: 40,
    padding: '0 16px',
  },
  submitBtn: {
    background: 'linear-gradient(135deg,#1e9dbf,#27b5d8)',
    border: 0,
    borderRadius: 9,
    boxShadow: '0 2px 8px rgba(30,157,191,.25)',
    color: '#fff',
    fontWeight: 700,
    minHeight: 40,
    padding: '0 20px',
    transition: 'opacity .15s',
  },
  message: {
    background: '#e8f7fb',
    border: '1px solid #9ddaeb',
    borderRadius: 8,
    color: '#0f7a96',
    fontSize: 12,
    margin: '0 0 4px',
    padding: '8px 12px',
  },
};

export function Modal({
  active, activeKey, editing, form, isModalOpen,
  loading, message, modalMode, relationOptions,
  onClose, onFormChange, onSubmit,
}) {
  if (!isModalOpen) return null;

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 480;

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={s.header}>
          <h2 style={s.headerTitle}>
            {modalMode === 'edit' ? `Edit ${active.label}` : `Tambah ${active.label}`}
          </h2>
          <button style={s.closeBtn} onClick={onClose} type="button"
            onMouseEnter={e => e.currentTarget.style.background = '#e5e7eb'}
            onMouseLeave={e => e.currentTarget.style.background = '#f3f4f6'}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form style={{ display: 'flex', flexDirection: 'column' }} onSubmit={onSubmit}>
          <div style={s.body}>
            <div style={s.bodyScroll}>
              <div style={{
                display: 'grid',
                gap: 12,
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
                margin: '18px 0 0',
              }}>
                {active.columns.map(col => {
                  // Skip computed columns (read-only, calculated fields)
                  if (col.computed) return null;
                  
                  // Hide payment_deadline when status is Lunas
                  if (activeKey === 'participants' && col.name === 'payment_deadline' && form.participant_status === 'Lunas') return null;
                  
                  // Show dp_amount only when status is DP
                  if (activeKey === 'participants' && col.name === 'dp_amount' && form.participant_status !== 'DP') return null;
                  
                  // Hide additional_charges field - will use custom UI instead
                  if (activeKey === 'participants' && col.name === 'additional_charges') return null;

                  const isCheckbox = col.type === 'boolean';
                  const isReadonly = (col.name === 'trip_code' && modalMode === 'add') || (activeKey === 'profit_distributions' && col.name !== 'trip_id');
                  const spanFull = ['notes', 'meeting_point', 'activity_title'].includes(col.name);

                  return (
                    <label key={col.name} style={{
                      ...(isCheckbox ? { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', display: 'flex' } : {}),
                      ...(spanFull || isMobile ? { gridColumn: 'span 1' } : {}),
                      color: '#374151',
                      fontSize: 12,
                      fontWeight: 600,
                      gap: isCheckbox ? 0 : 5,
                      letterSpacing: '.02em',
                      opacity: isReadonly ? 0.65 : 1,
                    }}>
                      <span>{col.label}</span>
                      {isReadonly ? (
                        <input type="text" value={col.type === 'currency' && form[col.name] ? money.format(form[col.name]) : form[col.name] ?? ''} readOnly
                          style={{ background: '#f3f4f6', borderRadius: 8, border: '1.5px solid #e5e7eb', color: '#9ca3af', cursor: 'not-allowed', height: 38, padding: '0 10px', width: '100%' }} />
                      ) : (
                        <Input
                          column={col}
                          value={form[col.name] ?? ''}
                          options={relationOptions[col.target] || col.selectOptions || []}
                          onChange={value => onFormChange(prev => ({ ...prev, [col.name]: value }))}
                        />
                      )}
                    </label>
                  );
                })}
              </div>

              {/* Additional Charges section for participants */}
              {activeKey === 'participants' && (
                <div style={{
                  marginTop: 20,
                  padding: 16,
                  background: '#fffbeb',
                  border: '1.5px solid #fdd8a8',
                  borderRadius: 12,
                }}>
                  <div style={{ marginBottom: 12 }}>
                    <h3 style={{ margin: '0 0 8px', fontSize: 13, fontWeight: 700, color: '#92400e' }}>
                      Biaya Tambahan
                    </h3>
                    <p style={{ margin: '0', fontSize: 11, color: '#9ca3af' }}>
                      Tambahkan biaya tambahan yang harus dibayar peserta
                    </p>
                  </div>

                  {/* List of charges */}
                  {form.additional_charges && form.additional_charges.length > 0 && (
                    <div style={{ marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {form.additional_charges.map((charge, idx) => (
                        <div key={idx} style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: 10,
                          background: '#fff',
                          border: '1px solid #fdd8a8',
                          borderRadius: 8,
                        }}>
                          <div>
                            <div style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>
                              {charge.description}
                            </div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: charge.amount < 0 ? '#16a34a' : '#f5921e', marginTop: 4 }}>
                              {charge.amount < 0 ? '−' : '+'} {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Math.abs(charge.amount))}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = form.additional_charges.filter((_, i) => i !== idx);
                              onFormChange(prev => ({ ...prev, additional_charges: updated }));
                            }}
                            style={{
                              background: '#fef2f2',
                              border: 0,
                              borderRadius: 6,
                              color: '#ef4444',
                              cursor: 'pointer',
                              padding: '4px 8px',
                              fontSize: 12,
                              fontWeight: 600,
                            }}
                          >
                            Hapus
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add charge button */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
                    <input
                      id="charge-description-input"
                      type="text"
                      placeholder="Keterangan (mis: Kamar tambahan)"
                      style={{
                        background: '#fff',
                        border: '1.5px solid #fdd8a8',
                        borderRadius: 8,
                        padding: '8px 10px',
                        fontSize: 12,
                        fontFamily: 'inherit',
                        outline: 'none',
                      }}
                    />
                    <input
                      id="charge-amount-input"
                      type="text"
                      placeholder="mis: 500000 atau -200000 (diskon)"
                      style={{
                        background: '#fff',
                        border: '1.5px solid #fdd8a8',
                        borderRadius: 8,
                        padding: '8px 10px',
                        fontSize: 12,
                        fontFamily: 'inherit',
                        outline: 'none',
                        width: 120,
                      }}
                      onInput={(e) => {
                        // Izinkan minus di awal untuk diskon, lalu format angka
                        const raw = e.target.value;
                        const isNegative = raw.startsWith('-');
                        const digits = raw.replace(/\D/g, '');
                        if (digits) {
                          e.target.value = (isNegative ? '-' : '') + new Intl.NumberFormat('id-ID').format(digits);
                        } else {
                          e.target.value = isNegative ? '-' : '';
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const descInput = document.getElementById('charge-description-input');
                        const amountInput = document.getElementById('charge-amount-input');
                        
                        if (!descInput.value.trim() || !amountInput.value.trim()) {
                          alert('Silakan isi keterangan dan nominal');
                          return;
                        }

                        const isNegative = amountInput.value.startsWith('-');
                        const amount = (Number(amountInput.value.replace(/[^0-9]/g, '')) || 0) * (isNegative ? -1 : 1);
                        if (amount === 0) {
                          alert('Nominal tidak boleh 0');
                          return;
                        }

                        const newCharge = {
                          description: descInput.value.trim(),
                          amount: amount,
                        };

                        onFormChange(prev => ({
                          ...prev,
                          additional_charges: [...(prev.additional_charges || []), newCharge],
                        }));

                        descInput.value = '';
                        amountInput.value = '';
                      }}
                      style={{
                        background: '#fbbf24',
                        border: 0,
                        borderRadius: 8,
                        color: '#92400e',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: 12,
                        padding: '8px 12px',
                        gridColumn: 'span 2',
                      }}
                    >
                      + Tambah Biaya
                    </button>
                  </div>
                </div>
              )}

              <div style={{ height: 20 }} />
            </div>
          </div>

          {/* Footer */}
          <div style={{
            ...s.footer,
            flexDirection: isMobile ? 'column-reverse' : 'row',
            gap: isMobile ? 8 : 10,
          }}>
            {message && <p style={{ ...s.message, marginRight: isMobile ? 0 : 'auto', width: isMobile ? '100%' : 'auto' }}>{message}</p>}
            <button style={{ ...s.cancelBtn, width: isMobile ? '100%' : 'auto' }} onClick={onClose} type="button">Batal</button>
            <button style={{ ...s.submitBtn, opacity: loading ? 0.6 : 1, width: isMobile ? '100%' : 'auto' }} disabled={loading} type="submit">
              {modalMode === 'edit' ? 'Simpan Perubahan' : 'Tambah Data'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
