import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, X } from 'lucide-react';

/**
 * Reusable searchable dropdown component.
 * Uses fixed positioning from trigger rect so it is never clipped by overflow containers.
 */
export function SearchableSelect({
  value = '',
  options = [],
  onChange = () => {},
  placeholder = '-- Pilih --',
  searchPlaceholder = 'Cari...',
  clearable = true,
  disabled = false,
  style = {},
  dropdownMinWidth = 220,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [pos, setPos] = useState({ top: 0, left: 0, width: 220, maxHeight: 240 });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const normalizedOptions = useMemo(
    () => (options || []).map(o => (typeof o === 'string' ? { value: o, label: o } : o)),
    [options]
  );

  const selected = useMemo(
    () => normalizedOptions.find(o => String(o.value) === String(value)),
    [normalizedOptions, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter(o =>
      `${o.label || ''} ${o.sub || ''}`.toLowerCase().includes(q)
    );
  }, [normalizedOptions, query]);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const width = Math.max(rect.width, dropdownMinWidth);
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < 180 && spaceAbove > spaceBelow;
    const maxHeight = Math.min(250, Math.max(130, (openUp ? spaceAbove : spaceBelow) - 48));
    const left = Math.min(rect.left, Math.max(8, window.innerWidth - width - 8));
    setPos({
      top: openUp ? undefined : rect.bottom + 4,
      bottom: openUp ? window.innerHeight - rect.top + 4 : undefined,
      left,
      width,
      maxHeight,
    });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();
    const handleOutside = (e) => {
      if (
        triggerRef.current && !triggerRef.current.contains(e.target) &&
        menuRef.current && !menuRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [open]);

  const hasValue = value !== '' && value !== null && value !== undefined;

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          setOpen(o => !o);
          setQuery('');
        }}
        style={{
          width: '100%',
          minHeight: 36,
          height: 38,
          padding: '0 10px',
          borderRadius: 8,
          border: open ? '1.5px solid #1e9dbf' : '1px solid #cbd5e1',
          background: disabled ? '#f1f5f9' : '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          fontSize: 13,
          color: hasValue ? '#0f172a' : '#64748b',
          fontWeight: hasValue ? 600 : 400,
          cursor: disabled ? 'not-allowed' : 'pointer',
          textAlign: 'left',
          outline: 'none',
          ...style,
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
          {selected ? selected.label : (hasValue ? String(value) : placeholder)}
        </span>
        {clearable && hasValue && !disabled ? (
          <span
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
              setOpen(false);
            }}
            style={{ display: 'inline-flex', color: '#94a3b8', padding: 2, flexShrink: 0 }}
            title="Hapus pilihan"
          >
            <X size={13} />
          </span>
        ) : (
          <ChevronDown size={14} color="#64748b" style={{ flexShrink: 0 }} />
        )}
      </button>

      {open && (
        <div
          ref={menuRef}
          style={{
            position: 'fixed',
            top: pos.top,
            bottom: pos.bottom,
            left: pos.left,
            width: pos.width,
            zIndex: 9999,
            background: '#fff',
            border: '1.5px solid #bae6fd',
            borderRadius: 10,
            boxShadow: '0 12px 32px rgba(15,23,42,0.18)',
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: 7, borderBottom: '1px solid #f1f5f9', position: 'relative' }}>
            <Search size={13} style={{ position: 'absolute', left: 15, top: '50%', transform: 'translateY(-50%)', color: '#64748b', pointerEvents: 'none' }} />
            <input
              type="search"
              autoFocus
              placeholder={searchPlaceholder}
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Escape') setOpen(false);
              }}
              style={{ width: '100%', minHeight: 32, height: 32, paddingLeft: 27, fontSize: 12.5, background: '#f8fafc', borderRadius: 7 }}
            />
          </div>
          <div style={{ maxHeight: pos.maxHeight, overflowY: 'auto' }}>
            {filtered.length === 0 ? (
              <div style={{ padding: '14px 12px', textAlign: 'center', fontSize: 12, color: '#94a3b8' }}>
                Tidak ada hasil cocok
              </div>
            ) : (
              filtered.map(opt => {
                const isSel = String(opt.value) === String(value);
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onChange(opt.value);
                      setOpen(false);
                      setQuery('');
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '8px 11px',
                      border: 0,
                      borderBottom: '1px solid #f8fafc',
                      cursor: 'pointer',
                      background: isSel ? '#e0f2fe' : '#fff',
                      color: isSel ? '#0369a1' : '#0f172a',
                      fontSize: 12.5,
                      fontWeight: isSel ? 700 : 500,
                      display: 'block',
                    }}
                  >
                    <div>{opt.label}</div>
                    {opt.sub && (
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 1 }}>{opt.sub}</div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
