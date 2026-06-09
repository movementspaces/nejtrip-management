import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

const BLUE = '#1e9dbf';

const s = {
  container: {
    position: 'relative',
    width: '100%',
  },
  trigger: {
    background: '#f9fafb',
    border: '1.5px solid #e5e7eb',
    borderRadius: 8,
    color: '#111827',
    minHeight: 38,
    padding: '0 10px',
    width: '100%',
    fontSize: 14,
    fontFamily: 'inherit',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    userSelect: 'none',
    transition: 'all 0.15s',
  },
  triggerOpen: {
    borderColor: BLUE,
    boxShadow: `0 0 0 3px rgba(30,157,191,0.1)`,
  },
  triggerEmpty: {
    color: '#9ca3af',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 4,
    background: '#fff',
    border: `1.5px solid ${BLUE}`,
    borderRadius: 8,
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
    zIndex: 1000,
    maxHeight: 240,
    overflowY: 'auto',
  },
  option: {
    padding: '10px 12px',
    cursor: 'pointer',
    color: '#374151',
    fontSize: 14,
    transition: 'background 0.15s',
    display: 'flex',
    alignItems: 'center',
  },
  optionHover: {
    background: '#f0f9fc',
  },
  optionSelected: {
    background: '#e8f7fb',
    color: BLUE,
    fontWeight: 600,
  },
  chevron: {
    flexShrink: 0,
    color: '#9ca3af',
    transition: 'transform 0.2s',
  },
};

export function CustomSelect({ column, value, options, onChange, required }) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const containerRef = useRef(null);
  const dropdownRef = useRef(null);

  // Get display value
  const opts = column.type === 'relation'
    ? options.map(o => ({ id: o.id, label: o.label }))
    : (column.selectOptions || []).map(o => ({ id: o, label: o }));

  const selectedOption = opts.find(o => o.id === value);
  const displayValue = selectedOption?.label || '';
  const isEmpty = !value;

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Scroll to hovered option
  useEffect(() => {
    if (dropdownRef.current && hoveredIndex >= 0) {
      const option = dropdownRef.current.children[hoveredIndex];
      if (option) {
        option.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [hoveredIndex]);

  return (
    <div style={s.container} ref={containerRef}>
      <button
        style={{
          ...s.trigger,
          ...(isOpen ? s.triggerOpen : {}),
          ...(isEmpty ? s.triggerEmpty : {}),
        }}
        onClick={() => setIsOpen(!isOpen)}
        type="button"
      >
        <span>{isEmpty ? `— Pilih ${column.label} —` : displayValue}</span>
        <ChevronDown
          size={18}
          style={{
            ...s.chevron,
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </button>

      {isOpen && (
        <div style={s.dropdown} ref={dropdownRef}>
          {opts.map((opt, idx) => (
            <div
              key={opt.id}
              style={{
                ...s.option,
                ...(hoveredIndex === idx ? s.optionHover : {}),
                ...(value === opt.id ? s.optionSelected : {}),
              }}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(-1)}
              onClick={() => {
                onChange(opt.id);
                setIsOpen(false);
              }}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
