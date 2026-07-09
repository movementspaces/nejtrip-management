import React from 'react';

const BLUE = '#1e9dbf';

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
    maxWidth: 480,
    width: '100%',
    padding: '28px 32px 24px',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    margin: '0 0 6px',
    color: '#111827',
  },
  subtitle: {
    fontSize: 13,
    color: '#9ca3af',
    margin: 0,
  },
  options: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    marginBottom: 24,
  },
  optionCard: {
    background: '#f9fafb',
    border: '2px solid #e5e7eb',
    borderRadius: 12,
    padding: '16px 20px',
    cursor: 'pointer',
    transition: 'all .15s',
  },
  optionCardActive: {
    background: '#e8f7fb',
    border: `2px solid ${BLUE}`,
    boxShadow: `0 0 0 3px rgba(30,157,191,.1)`,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: '#111827',
    margin: '0 0 4px',
  },
  optionDesc: {
    fontSize: 12,
    color: '#6b7280',
    margin: 0,
  },
  footer: {
    display: 'flex',
    gap: 10,
    justifyContent: 'flex-end',
  },
  cancelBtn: {
    background: '#fff',
    border: '1.5px solid #e5e7eb',
    borderRadius: 9,
    color: '#374151',
    cursor: 'pointer',
    fontWeight: 600,
    minHeight: 40,
    padding: '0 16px',
  },
  continueBtn: {
    background: `linear-gradient(135deg,${BLUE},#27b5d8)`,
    border: 0,
    borderRadius: 9,
    boxShadow: `0 2px 8px rgba(30,157,191,.25)`,
    color: '#fff',
    cursor: 'pointer',
    fontWeight: 700,
    minHeight: 40,
    padding: '0 22px',
    transition: 'opacity .15s',
  },
};

export function ExpenseTypeSelectionModal({ isOpen, onClose, onSelectType }) {
  const [selectedType, setSelectedType] = React.useState('Trip');

  if (!isOpen) return null;

  const handleContinue = () => {
    onSelectType(selectedType);
  };

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()}>
        <div style={s.header}>
          <h2 style={s.title}>Pilih Tipe Pengeluaran</h2>
          <p style={s.subtitle}>Tentukan apakah ini pengeluaran untuk trip tertentu atau operasional umum</p>
        </div>

        <div style={s.options}>
          {/* Option: Trip */}
          <div
            style={{
              ...s.optionCard,
              ...(selectedType === 'Trip' ? s.optionCardActive : {}),
            }}
            onClick={() => setSelectedType('Trip')}
            onMouseEnter={e => {
              if (selectedType !== 'Trip') {
                e.currentTarget.style.background = '#f3f4f6';
                e.currentTarget.style.borderColor = '#d1d5db';
              }
            }}
            onMouseLeave={e => {
              if (selectedType !== 'Trip') {
                e.currentTarget.style.background = '#f9fafb';
                e.currentTarget.style.borderColor = '#e5e7eb';
              }
            }}
          >
            <h3 style={s.optionTitle}>🎒 Pengeluaran Trip</h3>
            <p style={s.optionDesc}>
              Biaya yang terkait dengan trip tertentu (transportasi, akomodasi, vendor, dll)
            </p>
          </div>

          {/* Option: Operasional */}
          <div
            style={{
              ...s.optionCard,
              ...(selectedType === 'Operasional' ? s.optionCardActive : {}),
            }}
            onClick={() => setSelectedType('Operasional')}
            onMouseEnter={e => {
              if (selectedType !== 'Operasional') {
                e.currentTarget.style.background = '#f3f4f6';
                e.currentTarget.style.borderColor = '#d1d5db';
              }
            }}
            onMouseLeave={e => {
              if (selectedType !== 'Operasional') {
                e.currentTarget.style.background = '#f9fafb';
                e.currentTarget.style.borderColor = '#e5e7eb';
              }
            }}
          >
            <h3 style={s.optionTitle}>🏢 Pengeluaran Operasional</h3>
            <p style={s.optionDesc}>
              Biaya operasional perusahaan (gaji, kasbon, bonus, sewa, utilitas, pemeliharaan)
            </p>
          </div>
        </div>

        <div style={s.footer}>
          <button style={s.cancelBtn} onClick={onClose} type="button">
            Batal
          </button>
          <button style={s.continueBtn} onClick={handleContinue} type="button">
            Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
}
