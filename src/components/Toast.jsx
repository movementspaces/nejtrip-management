import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle, X } from 'lucide-react';

const s = {
  toast: (type, position) => ({
    position: 'fixed',
    ...(position === 'bottom-right' ? { bottom: 20, right: 20 } : { top: 20, right: 20 }),
    background: type === 'error' ? '#fee2e2' : '#dcfce7',
    border: type === 'error' ? '1.5px solid #fecaca' : '1.5px solid #86efac',
    borderRadius: 9,
    color: type === 'error' ? '#991b1b' : '#166534',
    padding: '14px 16px',
    display: 'flex',
    alignItems: 'flex-start',
    gap: 10,
    maxWidth: 400,
    boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
    zIndex: 9999,
    animation: 'slideIn 0.3s ease-out',
  }),

  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    flex: 1,
  },

  title: {
    fontSize: 13,
    fontWeight: 700,
    margin: 0,
  },

  message: {
    fontSize: 12,
    margin: 0,
    opacity: 0.9,
    lineHeight: 1.4,
  },

  icon: (type) => ({
    minWidth: 20,
    marginTop: 2,
    color: type === 'error' ? '#dc2626' : '#22c55e',
  }),

  closeBtn: {
    background: 'transparent',
    border: 0,
    color: 'inherit',
    cursor: 'pointer',
    padding: '2px',
    display: 'flex',
    marginLeft: 8,
    minWidth: 20,
  },

  keyframes: `
    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateX(400px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
    
    @keyframes slideOut {
      from {
        opacity: 1;
        transform: translateX(0);
      }
      to {
        opacity: 0;
        transform: translateX(400px);
      }
    }
  `,
};

export function Toast({ 
  type = 'success', 
  title = 'Sukses', 
  message = '', 
  duration = 3000, 
  onClose = () => {},
  position = 'bottom-right'
}) {
  const [isVisible, setIsVisible] = React.useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  return (
    <>
      <style>{s.keyframes}</style>
      <div 
        style={{
          ...s.toast(type, position),
          animation: !isVisible ? 'slideOut 0.3s ease-in' : 'slideIn 0.3s ease-out'
        }}
      >
        <div style={s.icon(type)}>
          {type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
        </div>
        <div style={s.content}>
          <p style={s.title}>{title}</p>
          {message && <p style={s.message}>{message}</p>}
        </div>
        <button
          style={s.closeBtn}
          onClick={() => setIsVisible(false)}
          type="button"
        >
          <X size={16} />
        </button>
      </div>
    </>
  );
}
