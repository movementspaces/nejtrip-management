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

  const typeMap = { currency: 'number', rating: 'number', datetime: 'datetime-local', url: 'url' };
  const inputType = typeMap[column.type] || column.type;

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
