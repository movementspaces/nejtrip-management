import React from 'react';

export function Metric({ label, value, accent = '#6366f1' }) {
  return (
    <div style={{
      background: '#fff',
      border: '1.5px solid #e5e7eb',
      borderRadius: 14,
      padding: '18px 20px',
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      borderTop: `3px solid ${accent}`,
    }}>
      <span style={{ color: '#6b7280', fontSize: 12, fontWeight: 600, letterSpacing: '.04em', textTransform: 'uppercase' }}>
        {label}
      </span>
      <strong style={{ fontSize: 22, color: '#111827', lineHeight: 1.2 }}>
        {value}
      </strong>
    </div>
  );
}
