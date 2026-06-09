import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

const BLUE = '#1e9dbf';
const ORANGE = '#f5921e';

const s = {
  wrapper: { display: 'flex', flexDirection: 'column', gap: 20 },
  
  card: {
    background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 18,
    boxShadow: '0 1px 4px rgba(0,0,0,.04)', padding: '24px'
  },

  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 14, fontWeight: 700, color: '#111827', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '.05em' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 },
  label: { color: '#374151', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.03em' },
  input: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 8,
    color: '#111827', height: 40, padding: '0 12px', fontSize: 13,
    outline: 'none', transition: 'border-color .15s', fontFamily: 'inherit'
  },
  textarea: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 8,
    color: '#111827', padding: '12px', fontSize: 13,
    outline: 'none', transition: 'border-color .15s',
    fontFamily: 'inherit', minHeight: 80, resize: 'none'
  },

  expensesGrid: { display: 'grid', gap: 12, marginTop: 12 },
  expenseCard: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 12,
    padding: '16px', display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 12, alignItems: 'start'
  },
  expenseInputs: { display: 'flex', flexDirection: 'column', gap: 8 },
  expenseRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 },

  buttonGroup: { display: 'flex', gap: 12, justifyContent: 'space-between', marginTop: 24 },
  btn: (variant = 'primary') => ({
    background: variant === 'primary' ? `linear-gradient(135deg,${BLUE},#27b5d8)` : variant === 'secondary' ? '#f3f4f6' : '#10b981',
    border: variant === 'secondary' ? '1px solid #d1d5db' : 0,
    borderRadius: 9, boxShadow: variant === 'primary' || variant === 'success' ? `0 2px 8px rgba(30,157,191,.2)` : 'none',
    color: variant === 'secondary' ? '#374151' : '#fff',
    fontWeight: 600, padding: '12px 20px', fontSize: 13,
    cursor: 'pointer', transition: 'opacity .15s', display: 'flex', alignItems: 'center', gap: 8
  }),
  addExpenseBtn: {
    background: 'transparent', border: `1.5px solid ${BLUE}`, borderRadius: 9,
    color: BLUE, fontWeight: 600, padding: '12px 20px', fontSize: 13,
    cursor: 'pointer', transition: 'background .15s', display: 'flex', alignItems: 'center', gap: 8
  },

  message: {
    background: '#e8f7fb', border: '1px solid #9ddaeb', borderRadius: 9,
    color: '#0f7a96', fontSize: 13, padding: '12px 16px', marginBottom: 16
  },
};

export function ExpenseForm({ trips = [], vendors = [], employees = [], loading = false, message = '', onSave = () => {}, onCancel = () => {} }) {
  const [selectionMode, setSelectionMode] = useState('trip'); // 'trip' or 'batch'
  const [tripId, setTripId] = useState('');
  const [batchName, setBatchName] = useState('');
  const [expenses, setExpenses] = useState([{ vendor_id: '', expense_category: '', amount: '', expense_date: '', notes: '', employee_name: '' }]);

  // Group Via Pelni trips by batch
  const groupedByBatch = {};
  const nonPelniTrips = [];
  
  trips.forEach(trip => {
    if (trip.trip_type === 'Via Pelni') {
      const match = String(trip.trip_name || '').match(/\(?(batch\s*\d+)\)?/i);
      const batch = match ? match[1].replace(/\s+/g, ' ').trim() : 'Tanpa Batch';
      if (!groupedByBatch[batch]) groupedByBatch[batch] = [];
      groupedByBatch[batch].push(trip);
    } else {
      nonPelniTrips.push(trip);
    }
  });

  // Get all trip IDs for selected batch
  const getSelectedTripIds = () => {
    if (selectionMode === 'batch' && batchName && groupedByBatch[batchName]) {
      return groupedByBatch[batchName].map(t => t.id);
    } else if (selectionMode === 'trip' && tripId) {
      return [tripId];
    }
    return [];
  };

  const addExpense = () => {
    setExpenses(prev => [...prev, { vendor_id: '', expense_category: '', amount: '', expense_date: '', notes: '', employee_name: '' }]);
  };

  const removeExpense = (idx) => {
    setExpenses(prev => prev.filter((_, i) => i !== idx));
  };

  const updateExpense = (idx, field, value) => {
    setExpenses(prev => {
      const newExpenses = [...prev];
      newExpenses[idx][field] = value;
      return newExpenses;
    });
  };

  const handleSave = async () => {
    const selectedTripIds = getSelectedTripIds();
    if (selectedTripIds.length === 0) {
      alert('Pilih trip atau batch terlebih dahulu');
      return;
    }

    const items = expenses.filter(exp => exp.vendor_id || exp.expense_category);
    
    if (items.length === 0) {
      alert('Tambahkan minimal 1 pengeluaran');
      return;
    }

    // Create expense entries for each selected trip
    const payloads = [];
    selectedTripIds.forEach(tid => {
      items.forEach(exp => {
        payloads.push({
          trip_id: tid,
          vendor_id: exp.vendor_id || null,
          expense_category: exp.expense_category || null,
          amount: Number(exp.amount) || 0,
          expense_date: exp.expense_date || new Date().toISOString().split('T')[0],
          notes: (exp.employee_name ? `Penyewa: ${exp.employee_name}` : '') + (exp.notes ? ` - ${exp.notes}` : '') || null
        });
      });
    });

    // Reset form state before saving
    setSelectionMode('trip');
    setTripId('');
    setBatchName('');
    setExpenses([{ vendor_id: '', expense_category: '', amount: '', expense_date: '', notes: '', employee_name: '' }]);

    await onSave(payloads);
  };

  return (
    <div style={s.wrapper}>
      {message && <p style={s.message}>{message}</p>}

      {/* Trip Selection Card */}
      <div style={s.card}>
        <h3 style={s.sectionTitle}>Pilih Trip</h3>
        
        {/* Selection Mode Tabs */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <button
            style={{
              background: selectionMode === 'trip' ? BLUE : '#e5e7eb',
              border: 0, borderRadius: 8, color: '#fff', fontWeight: 600,
              padding: '8px 16px', fontSize: 12, cursor: 'pointer', transition: 'background .15s'
            }}
            onClick={() => { setSelectionMode('trip'); setBatchName(''); }}
            type="button"
          >
            Trip Individual
          </button>
          {Object.keys(groupedByBatch).length > 0 && (
            <button
              style={{
                background: selectionMode === 'batch' ? BLUE : '#e5e7eb',
                border: 0, borderRadius: 8, color: '#fff', fontWeight: 600,
                padding: '8px 16px', fontSize: 12, cursor: 'pointer', transition: 'background .15s'
              }}
              onClick={() => { setSelectionMode('batch'); setTripId(''); }}
              type="button"
            >
              Via Pelni Batch
            </button>
          )}
        </div>

        {/* Trip Selection */}
        {selectionMode === 'trip' ? (
          <div style={s.formGroup}>
            <label style={s.label}>Trip</label>
            <select
              value={tripId}
              onChange={e => setTripId(e.target.value)}
              style={s.input}
              onFocus={e => e.target.style.borderColor = BLUE}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'}
            >
              <option value="">-- Pilih Trip --</option>
              {nonPelniTrips.map(trip => (
                <option key={trip.id} value={trip.id}>
                  {trip.trip_code} - {trip.trip_name}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div style={s.formGroup}>
            <label style={s.label}>Batch</label>
            <select
              value={batchName}
              onChange={e => setBatchName(e.target.value)}
              style={s.input}
              onFocus={e => e.target.style.borderColor = BLUE}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'}
            >
              <option value="">-- Pilih Batch --</option>
              {Object.keys(groupedByBatch).sort().map(batch => (
                <option key={batch} value={batch}>
                  {batch} ({groupedByBatch[batch].length} trip)
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {(tripId || batchName) && (
        <>
          {/* Expenses Card */}
          <div style={s.card}>
            <h3 style={s.sectionTitle}>Pengeluaran</h3>

            <div style={s.expensesGrid}>
              {expenses.map((exp, idx) => (
                <div key={idx} style={s.expenseCard}>
                  <div style={s.expenseInputs}>
                    <div style={s.expenseRow}>
                      <div style={s.formGroup}>
                        <label style={s.label}>Vendor</label>
                        <select
                          value={exp.vendor_id}
                          onChange={e => updateExpense(idx, 'vendor_id', e.target.value)}
                          style={s.input}
                        >
                          <option value="">-- Pilih Vendor --</option>
                          {vendors.map(v => (
                            <option key={v.id} value={v.id}>{v.vendor_name}</option>
                          ))}
                        </select>
                      </div>
                      <div style={s.formGroup}>
                        <label style={s.label}>Kategori</label>
                        <input
                          type="text"
                          value={exp.expense_category}
                          onChange={e => updateExpense(idx, 'expense_category', e.target.value)}
                          placeholder="Kategori pengeluaran"
                          style={s.input}
                        />
                      </div>
                    </div>

                    <div style={s.expenseRow}>
                      <div style={s.formGroup}>
                        <label style={s.label}>Jumlah</label>
                        <input
                          type="number"
                          value={exp.amount}
                          onChange={e => updateExpense(idx, 'amount', e.target.value)}
                          placeholder="0"
                          style={s.input}
                        />
                      </div>
                      <div style={s.formGroup}>
                        <label style={s.label}>Tanggal</label>
                        <input
                          type="date"
                          value={exp.expense_date}
                          onChange={e => updateExpense(idx, 'expense_date', e.target.value)}
                          style={s.input}
                        />
                      </div>
                    </div>

                    <div style={s.formGroup}>
                      <label style={s.label}>Penyewa/Karyawan</label>
                      <input
                        type="text"
                        value={exp.employee_name}
                        onChange={e => updateExpense(idx, 'employee_name', e.target.value)}
                        placeholder="Nama karyawan/penyewa"
                        style={s.input}
                      />
                    </div>

                    <div style={s.formGroup}>
                      <label style={s.label}>Catatan</label>
                      <textarea
                        value={exp.notes}
                        onChange={e => updateExpense(idx, 'notes', e.target.value)}
                        placeholder="Catatan tambahan"
                        style={{ ...s.textarea, minHeight: 60 }}
                      />
                    </div>
                  </div>

                  {expenses.length > 1 && (
                    <button
                      style={{ background: 'transparent', border: 0, color: '#dc2626', cursor: 'pointer', padding: 0 }}
                      onClick={() => removeExpense(idx)}
                      type="button"
                      title="Hapus pengeluaran"
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add Expense Button */}
            <button
              style={s.addExpenseBtn}
              onClick={addExpense}
              type="button"
            >
              <Plus size={16} /> Tambah Pengeluaran
            </button>
          </div>

          {/* Action Buttons */}
          <div style={s.buttonGroup}>
            <button
              style={s.btn('secondary')}
              onClick={onCancel}
              disabled={loading}
              type="button"
            >
              Batal
            </button>
            <button
              style={s.btn('primary')}
              onClick={handleSave}
              disabled={loading || getSelectedTripIds().length === 0}
              type="button"
            >
              {loading ? 'Menyimpan...' : '✓ Simpan Pengeluaran'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
