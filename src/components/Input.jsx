import React from 'react';
import { CustomSelect } from './CustomSelect.jsx';

export function Input({ column, value, options, onChange }) {
  const base = {
    background: '#f9fafb',
    border: '1.5px solid #e5e7eb',
    borderRadius: 8,
    color: '#111827',
    minHeight: 38,
    padding: '0 10px',
    width: '100%',
    fontSize: 14,
    outline: 'none',
    fontFamily: 'inherit',
  };

  if (column.type === 'relation' || column.type === 'select') {
    return (
      <CustomSelect
        column={column}
        value={value}
        options={options}
        onChange={onChange}
        required={column.required}
      />
    );
  }

  if (column.type === 'boolean') {
    return (
      <input
        type="checkbox"
        checked={Boolean(value)}
        onChange={e => onChange(e.target.checked)}
        style={{ width: 18, height: 18, minHeight: 18, cursor: 'pointer', accentColor: '#6366f1' }}
      />
    );
  }

  // Format currency for display (2000000 → 2.000.000)
  const formatCurrency = (val) => {
    const num = String(val || '').replace(/\D/g, '');
    if (!num) return '';
    return num.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  // Parse formatted currency back to number (2.000.000 → 2000000)
  const parseCurrency = (val) => {
    return String(val || '').replace(/\./g, '').replace(/\D/g, '');
  };

  const typeMap = { currency: 'text', rating: 'number', datetime: 'datetime-local', url: 'url' };
  const inputType = typeMap[column.type] || column.type;

  // For currency input, format the display value and parse on change
  if (column.type === 'currency') {
    return (
      <input
        style={base}
        type={inputType}
        value={formatCurrency(value)}
        onChange={e => onChange(parseCurrency(e.target.value))}
        required={column.required}
        placeholder="0"
      />
    );
  }

  return (
    <input
      style={base}
      type={inputType}
      value={value}
      onChange={e => onChange(e.target.value)}
      required={column.required}
      min={column.type === 'rating' ? 1 : undefined}
      max={column.type === 'rating' ? 5 : undefined}
      step={column.type === 'currency' ? 1000 : undefined}
    />
  );
}
