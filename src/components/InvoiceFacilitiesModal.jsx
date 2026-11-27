import React, { useState, useEffect } from 'react';
import { X, FileText, Download } from 'lucide-react';

const BLUE = '#1e9dbf';

const s = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: 12,
  },
  modal: {
    background: '#fff',
    borderRadius: 16,
    maxWidth: 600,
    width: '100%',
    maxHeight: '92dvh',
    overflow: 'auto',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
  },
  header: {
    alignItems: 'center',
    borderBottom: '1.5px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'space-between',
    padding: '20px 24px',
  },
  title: {
    color: '#111827',
    fontSize: 18,
    fontWeight: 700,
    margin: 0,
  },
  closeBtn: {
    background: 'transparent',
    border: 0,
    color: '#9ca3af',
    cursor: 'pointer',
    padding: 4,
    borderRadius: 6,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 24,
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  infoCard: {
    background: 'linear-gradient(135deg, #f0f9fc, #fff8f0)',
    border: '1.5px solid #b8e6f0',
    borderRadius: 12,
    padding: 16,
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '8px 0',
    borderBottom: '1px solid rgba(0,0,0,0.05)',
  },
  infoLabel: {
    color: '#6b7280',
    fontSize: 13,
    fontWeight: 600,
  },
  infoValue: {
    color: '#111827',
    fontSize: 13,
    fontWeight: 700,
  },
  membersList: {
    background: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  memberItem: {
    color: '#374151',
    fontSize: 13,
    padding: '4px 0',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  label: {
    color: '#374151',
    fontSize: 13,
    fontWeight: 600,
  },
  textarea: {
    background: '#f9fafb',
    border: '1.5px solid #e5e7eb',
    borderRadius: 8,
    color: '#111827',
    fontSize: 13,
    fontFamily: 'inherit',
    outline: 'none',
    padding: 12,
    resize: 'vertical',
    minHeight: 200,
    lineHeight: 1.6,
  },
  helperText: {
    color: '#9ca3af',
    fontSize: 12,
    marginTop: 4,
  },
  footer: {
    borderTop: '1.5px solid #e5e7eb',
    display: 'flex',
    gap: 12,
    justifyContent: 'flex-end',
    padding: '16px 24px',
  },
  btn: (variant) => ({
    background: variant === 'primary' 
      ? `linear-gradient(135deg,${BLUE},#27b5d8)` 
      : '#f3f4f6',
    border: variant === 'primary' ? 0 : '1px solid #d1d5db',
    borderRadius: 8,
    boxShadow: variant === 'primary' ? `0 2px 8px rgba(30,157,191,.2)` : 'none',
    color: variant === 'primary' ? '#fff' : '#374151',
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 600,
    padding: '10px 20px',
    transition: 'opacity .15s',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  }),
};

export function InvoiceFacilitiesModal({
  isOpen,
  participant,
  groupMembers = [],
  trip,
  defaultFacilities,
  onGenerate,
  onClose,
  loading = false,
}) {
  const [facilities, setFacilities] = useState('');

  useEffect(() => {
    if (isOpen && defaultFacilities) {
      setFacilities(defaultFacilities);
    }
  }, [isOpen, defaultFacilities]);

  if (!isOpen) return null;

  const isGroup = participant?.group_id && groupMembers.length > 1;
  const totalAmount = isGroup 
    ? groupMembers.reduce((sum, m) => sum + Number(m.package_price || 0), 0)
    : Number(participant?.package_price || 0);

  const handleGenerate = () => {
    onGenerate(facilities);
  };

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={s.header}>
          <h2 style={s.title} className="flex items-center gap-2"><FileText size={20} /> Generate Invoice {isGroup ? '- Grup' : ''}</h2>
          <button style={s.closeBtn} onClick={onClose} type="button">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div style={s.body}>
          {/* Info Card */}
          <div style={s.infoCard}>
            {isGroup ? (
              <>
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>Nama Grup</span>
                  <span style={s.infoValue}>{participant?.group_name || '-'}</span>
                </div>
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>Jumlah Anggota</span>
                  <span style={s.infoValue}>{groupMembers.length} orang</span>
                </div>
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>Trip</span>
                  <span style={s.infoValue}>{trip?.trip_name || '-'}</span>
                </div>
                <div style={{ ...s.infoRow, borderBottom: 'none' }}>
                  <span style={s.infoLabel}>Total Biaya</span>
                  <span style={{ ...s.infoValue, color: BLUE, fontSize: 15 }}>
                    Rp {totalAmount.toLocaleString('id-ID')}
                  </span>
                </div>

                {/* Members List */}
                <div style={s.membersList}>
                  <div style={{ ...s.label, marginBottom: 8 }}>Anggota Grup:</div>
                  {groupMembers.map((member, idx) => (
                    <div key={member.id} style={s.memberItem}>
                      {idx + 1}. {member.full_name} - Rp {Number(member.package_price || 0).toLocaleString('id-ID')}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>Nama</span>
                  <span style={s.infoValue}>{participant?.full_name || '-'}</span>
                </div>
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>Trip</span>
                  <span style={s.infoValue}>{trip?.trip_name || '-'}</span>
                </div>
                <div style={{ ...s.infoRow, borderBottom: 'none' }}>
                  <span style={s.infoLabel}>Paket</span>
                  <span style={{ ...s.infoValue, color: BLUE, fontSize: 15 }}>
                    Rp {totalAmount.toLocaleString('id-ID')}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Facilities Input */}
          <div style={s.formGroup}>
            <label style={s.label}>
              Fasilitas yang Didapatkan {isGroup && '(untuk seluruh grup)'}
            </label>
            <textarea
              style={s.textarea}
              value={facilities}
              onChange={(e) => setFacilities(e.target.value)}
              placeholder="Masukkan deskripsi fasilitas..."
              rows={10}
            />
            <span style={s.helperText}>
              {isGroup 
                ? 'Edit deskripsi fasilitas yang berlaku untuk semua anggota grup'
                : 'Edit deskripsi fasilitas yang akan muncul di invoice PDF'
              }
            </span>
          </div>
        </div>

        {/* Footer */}
        <div style={s.footer}>
          <button
            style={s.btn('secondary')}
            onClick={onClose}
            disabled={loading}
            type="button"
          >
            Batal
          </button>
          <button
            style={s.btn('primary')}
            onClick={handleGenerate}
            disabled={loading || !facilities.trim()}
            type="button"
          >
            {loading ? 'Generating...' : <><Download size={16} /> Generate PDF</>}
          </button>
        </div>
      </div>
    </div>
  );
}
