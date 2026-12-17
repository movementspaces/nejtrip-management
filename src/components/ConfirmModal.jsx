import React from 'react';
import { AlertTriangle, Trash2, LogOut } from 'lucide-react';

export function ConfirmModal({
  isOpen,
  type = 'delete', // 'delete' or 'logout'
  title,
  message,
  confirmText = '',
  itemLabel = '',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 480;
  const isDeleteType = type === 'delete';
  const isLogoutType = type === 'logout';

  const confirmBg = isLogoutType 
    ? 'bg-red-600 hover:bg-red-700'
    : 'bg-red-600 hover:bg-red-700';

  const cancelBg = 'bg-gray-200 hover:bg-gray-300 text-gray-900';

  const Icon = isLogoutType ? LogOut : AlertTriangle;
  const iconColor = isLogoutType ? 'text-red-600' : 'text-orange-600';

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1001,
      }}
      onClick={onCancel}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 18,
          padding: 28,
          maxWidth: 420,
          width: '90%',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e5e7eb',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className={`p-3 rounded-full ${isLogoutType ? 'bg-red-50' : 'bg-orange-50'}`}>
            <Icon size={28} className={iconColor} />
          </div>
        </div>

        {/* Title */}
        <h2
          style={{
            color: '#111827',
            fontSize: 18,
            fontWeight: 700,
            margin: '0 0 8px',
            textAlign: 'center',
          }}
        >
          {title || (isDeleteType ? 'Hapus Data?' : 'Logout?')}
        </h2>

        {/* Message */}
        <p
          style={{
            color: '#6b7280',
            fontSize: 14,
            margin: '0 0 24px',
            textAlign: 'center',
            lineHeight: 1.5,
          }}
        >
          {message || (
            isDeleteType
              ? `Anda akan menghapus ${itemLabel}. Tindakan ini tidak dapat dibatalkan.`
              : 'Anda akan keluar dari sistem. Pastikan semua data sudah tersimpan.'
          )}
        </p>

        {/* Buttons */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
            gap: 12,
          }}
        >
          <button
            onClick={onCancel}
            disabled={loading}
            style={{
              padding: '10px 16px',
              borderRadius: 10,
              border: 'none',
              fontSize: 14,
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              background: '#e5e7eb',
              color: '#111827',
              transition: 'all 0.2s',
              opacity: loading ? 0.5 : 1,
            }}
            className="hover:bg-gray-300 active:scale-95 transition-all"
          >
            Batal
          </button>

          <button
            onClick={onConfirm}
            disabled={loading}
            style={{
              padding: '10px 16px',
              borderRadius: 10,
              border: 'none',
              fontSize: 14,
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              background: '#dc2626',
              color: '#fff',
              transition: 'all 0.2s',
              opacity: loading ? 0.7 : 1,
            }}
            className="hover:bg-red-700 active:scale-95 transition-all"
          >
            {loading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 14,
                    height: 14,
                    border: '2px solid rgba(255,255,255,.3)',
                    borderTop: '2px solid #fff',
                    borderRadius: '50%',
                    animation: 'spin 0.6s linear infinite',
                  }}
                />
                <span>Memproses...</span>
              </div>
            ) : (
              confirmText || (isDeleteType ? 'Hapus' : (isLogoutType ? 'Logout' : 'Ya, Lanjutkan'))
            )}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
