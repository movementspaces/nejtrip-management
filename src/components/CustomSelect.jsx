import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search } from 'lucide-react';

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
    position: 'fixed',
    background: '#fff',
    border: `1.5px solid ${BLUE}`,
    borderRadius: 8,
    boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
    zIndex: 9999,
    maxHeight: 240,
    overflowY: 'auto',
    minWidth: 200,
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
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 200 });
  const containerRef = useRef(null);
  const dropdownRef = useRef(null);

  // Get display value
  const opts = column.type === 'relation'
    ? options.map(o => ({ id: o.id, label: o.label }))
    : (column.selectOptions || []).map(o => ({ id: o, label: o }));

  const filteredOpts = searchQuery.trim()
    ? opts.filter(o => String(o.label || '').toLowerCase().includes(searchQuery.trim().toLowerCase()))
    : opts;

  const selectedOption = opts.find(o => o.id === value);
  const displayValue = selectedOption?.label || '';
  const isEmpty = !value;

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!isOpen) return;
    
    function handleClickOutside(e) {
      const isClickInContainer = containerRef.current && containerRef.current.contains(e.target);
      const isClickInDropdown = dropdownRef.current && dropdownRef.current.contains(e.target);
      
      if (!isClickInContainer && !isClickInDropdown) {
        setIsOpen(false);
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Scroll to hovered option
  useEffect(() => {
    if (dropdownRef.current && hoveredIndex >= 0) {
      const option = dropdownRef.current.children[hoveredIndex];
      if (option) {
        option.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [hoveredIndex]);

  // Calculate dropdown position
  useEffect(() => {
    if (containerRef.current && isOpen) {
      const rect = containerRef.current.getBoundingClientRect();
      setDropdownPos({
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width,
      });
    }
  }, [isOpen]);

  // Update position on scroll/resize
  useEffect(() => {
    if (!isOpen) return;

    const updatePos = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDropdownPos({
          top: rect.bottom + 4,
          left: rect.left,
          width: rect.width,
        });
      }
    };

    window.addEventListener('scroll', updatePos, true);
    window.addEventListener('resize', updatePos);
    return () => {
      window.removeEventListener('scroll', updatePos, true);
      window.removeEventListener('resize', updatePos);
    };
  }, [isOpen]);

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

      {isOpen && dropdownPos.top > 0 && (
        <div style={{ ...s.dropdown, top: dropdownPos.top, left: dropdownPos.left, width: dropdownPos.width, overflow: 'hidden', display: 'flex', flexDirection: 'column' }} ref={dropdownRef}>
          <div style={{ padding: 6, borderBottom: '1px solid #f1f5f9', position: 'relative' }}>
            <Search size={13} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none' }} />
            <input
              type="search"
              autoFocus
              placeholder={`Cari ${column.label}...`}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onMouseDown={e => e.stopPropagation()}
              style={{ width: '100%', minHeight: 32, height: 32, paddingLeft: 26, fontSize: 12.5, background: '#f9fafb' }}
            />
          </div>
          <div style={{ overflowY: 'auto', maxHeight: 200 }}>
            {filteredOpts.length === 0 ? (
              <div style={{ padding: 12, textAlign: 'center', fontSize: 12, color: '#9ca3af' }}>Tidak ada hasil</div>
            ) : filteredOpts.map((opt, idx) => (
              <div
                key={opt.id}
                style={{
                  ...s.option,
                  ...(hoveredIndex === idx ? s.optionHover : {}),
                  ...(value === opt.id ? s.optionSelected : {}),
                }}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(-1)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onChange(opt.id);
                  setIsOpen(false);
                  setSearchQuery('');
                }}
              >
                {opt.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
