import React, { useState } from 'react';
import { Plus, Trash2, Package, User, Check } from 'lucide-react';
import { CustomSelect } from './CustomSelect.jsx';
import { TripSelectionModal } from './TripSelectionModal.jsx';

const BLUE = '#1e9dbf';
const ORANGE = '#f5921e';

// Rupiah formatting functions
function formatRupiah(val) {
  const n = Number(String(val).replace(/\D/g, '')) || 0;
  return n === 0 ? '' : n.toLocaleString('id-ID');
}
function parseRupiah(str) {
  return Number(String(str).replace(/\./g, '').replace(',', '.')) || 0;
}

const s = {
  wrapper: { display: 'flex', flexDirection: 'column', gap: 20 },
  
  card: {
    background: '#fff', border: '1.5px solid #e2eaed', borderRadius: 14,
    boxShadow: '0 1px 3px rgba(0,0,0,.05)', padding: '20px'
  },

  sectionTitle: { fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '.05em' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 },
  label: { color: '#6b7280', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em' },
  input: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 8,
    color: '#111827', minHeight: 38, padding: '0 12px', fontSize: 13,
    outline: 'none', transition: 'border-color .15s', fontFamily: 'inherit', width: '100%'
  },

  expensesGrid: { display: 'grid', gap: 14, marginTop: 14 },
  expenseCard: {
    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 11,
    padding: '14px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 14, alignItems: 'start'
  },
  expenseInner: { display: 'flex', flexDirection: 'column', gap: 12 },
  expenseTypeRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 10 },
  expenseMainRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 10 },
  expenseBottomRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 10 },

  typeTab: (active) => ({
    background: active ? BLUE : '#e5e7eb',
    border: 0, borderRadius: 7, color: '#fff', fontWeight: 600,
    padding: '7px 14px', fontSize: 12, cursor: 'pointer', transition: 'background .15s'
  }),

  deleteBtn: {
    background: '#fef2f2', border: 0, borderRadius: 8, color: '#dc2626',
    cursor: 'pointer', padding: '8px', display: 'flex', alignItems: 'center',
    justifyContent: 'center', transition: 'background .15s'
  },

  buttonGroup: { display: 'flex', gap: 12, justifyContent: 'space-between', marginTop: 28 },
  btn: (variant = 'primary') => ({
    background: variant === 'primary' ? `linear-gradient(135deg,${BLUE},#27b5d8)` : variant === 'secondary' ? '#f3f4f6' : '#10b981',
    border: variant === 'secondary' ? '1px solid #d1d5db' : 0,
    borderRadius: 8, boxShadow: variant === 'primary' || variant === 'success' ? `0 2px 8px rgba(30,157,191,.2)` : 'none',
    color: variant === 'secondary' ? '#374151' : '#fff',
    fontWeight: 600, padding: '11px 20px', fontSize: 13,
    cursor: 'pointer', transition: 'opacity .15s', display: 'flex', alignItems: 'center', gap: 8
  }),
  addBtn: {
    background: 'transparent', border: `1.5px solid ${BLUE}`, borderRadius: 8,
    color: BLUE, fontWeight: 600, padding: '11px 16px', fontSize: 12,
    cursor: 'pointer', transition: 'background .15s', display: 'flex', alignItems: 'center', gap: 6
  },

  message: {
    background: '#e8f7fb', border: '1px solid #9ddaeb', borderRadius: 9,
    color: '#0f7a96', fontSize: 13, padding: '12px 16px', marginBottom: 16
  },
  tabGroup: { display: 'flex', gap: 8, marginBottom: 12 },
};

export function ExpenseForm({ editing = null, trips = [], vendors = [], employees = [], loading = false, message = '', onSave = () => {}, onCancel = () => {} }) {
  const [showTripModal, setShowTripModal] = useState(!editing); // Don't show modal if editing
  const [tripSelected, setTripSelected] = useState(!!editing); // Pre-selected if editing
  const [selectionMode, setSelectionMode] = useState('trip');
  const [tripId, setTripId] = useState(editing ? editing.trip_id : '');
  const [batchName, setBatchName] = useState('');
  const [vendorExpenses, setVendorExpenses] = useState([]);
  const [customExpenses, setCustomExpenses] = useState([]);
  const [salaryExpenses, setSalaryExpenses] = useState([]);

  // Pre-populate expenses if editing
  React.useEffect(() => {
    if (editing && tripId) {
      // Populate expenses based on editing data
      const trip = trips.find(t => t.id === tripId);
      
      // Check if expense has vendor_id AND expense_category matches a vendor name
      const vendor = vendors.find(v => v.id === editing.vendor_id);
      const isVendorExpense = editing.vendor_id && vendor;
      const isSalaryExpense = editing.expense_category === 'Gaji';
      
      if (isVendorExpense) {
        // Vendor expense
        setVendorExpenses([{
          vendor_id: editing.vendor_id,
          employee_id: '',
          amount: editing.amount,
          expense_date: editing.expense_date
        }]);
        setCustomExpenses([]);
        setSalaryExpenses([]);
      } else if (isSalaryExpense) {
        // Salary expense - parse employee_id and keterangan from notes
        const match = editing.notes?.match(/^Gaji: ([\w\s]+)(?: - (.+))?$/) || [];
        setSalaryExpenses([{
          employee_id: '',
          keterangan: match[2] || '',
          amount: editing.amount,
          expense_date: editing.expense_date
        }]);
        setVendorExpenses([]);
        setCustomExpenses([]);
      } else {
        // Custom expense
        setCustomExpenses([{
          custom_category: editing.expense_category,
          amount: editing.amount,
          expense_date: editing.expense_date
        }]);
        setVendorExpenses([]);
        setSalaryExpenses([]);
      }
    }
  }, [editing, tripId, vendors]);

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

  const handleTripModalSelect = (mode, value) => {
    setSelectionMode(mode);
    if (mode === 'trip') {
      setTripId(value);
    } else {
      setBatchName(value);
    }
    setTripSelected(true);
    setShowTripModal(false);
  };

  const handleChangeTripSelection = () => {
    setShowTripModal(true);
  };

  const addVendorExpense = () => {
    setVendorExpenses(prev => [...prev, { vendor_id: '', employee_id: '', amount: '', expense_date: '' }]);
  };

  const addCustomExpense = () => {
    setCustomExpenses(prev => [...prev, { custom_category: '', amount: '', expense_date: '' }]);
  };

  const addSalaryExpense = () => {
    setSalaryExpenses(prev => [...prev, { employee_id: '', keterangan: '', amount: '', expense_date: '' }]);
  };

  const removeVendorExpense = (idx) => {
    setVendorExpenses(prev => prev.filter((_, i) => i !== idx));
  };

  const removeCustomExpense = (idx) => {
    setCustomExpenses(prev => prev.filter((_, i) => i !== idx));
  };

  const removeSalaryExpense = (idx) => {
    setSalaryExpenses(prev => prev.filter((_, i) => i !== idx));
  };

  const updateVendorExpense = (idx, field, value) => {
    setVendorExpenses(prev => {
      const newExpenses = [...prev];
      newExpenses[idx][field] = value;
      return newExpenses;
    });
  };

  const updateCustomExpense = (idx, field, value) => {
    setCustomExpenses(prev => {
      const newExpenses = [...prev];
      newExpenses[idx][field] = value;
      return newExpenses;
    });
  };

  const updateSalaryExpense = (idx, field, value) => {
    setSalaryExpenses(prev => {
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

    const vendorItems = vendorExpenses.filter(exp => exp.vendor_id);
    const customItems = customExpenses.filter(exp => exp.custom_category);
    const salaryItems = salaryExpenses.filter(exp => exp.employee_id);
    
    if (vendorItems.length === 0 && customItems.length === 0 && salaryItems.length === 0) {
      alert('Tambahkan minimal 1 pengeluaran');
      return;
    }

    // Create expense entries for each selected trip
    const payloads = [];
    
    // Vendor expenses
    selectedTripIds.forEach(tid => {
      vendorItems.forEach(exp => {
        const vendor = vendors.find(v => v.id === exp.vendor_id);
        const employee = employees.find(e => e.id === exp.employee_id);
        
        let notes = '';
        if (employee) {
          notes = `Penyewa: ${employee.full_name}`;
        }
        
        payloads.push({
          trip_id: tid,
          vendor_id: exp.vendor_id,
          expense_category: vendor?.vendor_name,
          amount: Number(exp.amount) || 0,
          expense_date: exp.expense_date || new Date().toISOString().split('T')[0],
          notes: notes || null
        });
      });
    });

    // Custom expenses
    selectedTripIds.forEach(tid => {
      customItems.forEach(exp => {
        payloads.push({
          trip_id: tid,
          vendor_id: null,
          expense_category: exp.custom_category,
          amount: Number(exp.amount) || 0,
          expense_date: exp.expense_date || new Date().toISOString().split('T')[0],
          notes: null
        });
      });
    });

    // Salary expenses
    selectedTripIds.forEach(tid => {
      salaryItems.forEach(exp => {
        const employee = employees.find(e => e.id === exp.employee_id);
        let notes = `Gaji: ${employee?.full_name || ''}`;
        if (exp.keterangan) {
          notes += ` - ${exp.keterangan}`;
        }
        
        payloads.push({
          trip_id: tid,
          vendor_id: null,
          expense_category: 'Gaji',
          amount: Number(exp.amount) || 0,
          expense_date: exp.expense_date || new Date().toISOString().split('T')[0],
          notes: notes || null
        });
      });
    });

    // Reset form state before saving
    setSelectionMode('trip');
    setTripId('');
    setBatchName('');
    setVendorExpenses([]);
    setCustomExpenses([]);
    setSalaryExpenses([]);

    await onSave(payloads);
  };

  return (
    <div style={s.wrapper}>
      {/* Trip Selection Modal */}
      <TripSelectionModal
        isOpen={showTripModal}
        trips={trips}
        onSelect={handleTripModalSelect}
        onClose={onCancel}
      />

      {message && <p style={s.message}>{message}</p>}

      {/* Show form only after trip is selected */}
      {tripSelected && (
        <>
          {/* Selected Trip Info Card */}
          <div style={s.card}>
            <h3 style={s.sectionTitle}>Trip Terpilih</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
              <div>
                {selectionMode === 'trip' ? (
                  <>
                    <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 4px' }}>
                      {trips.find(t => t.id === tripId)?.trip_code} - {trips.find(t => t.id === tripId)?.trip_name}
                    </p>
                    <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
                      {trips.find(t => t.id === tripId)?.trip_type}
                    </p>
                  </>
                ) : (
                  <>
                    <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 4px' }}>
                      Via Pelni — {batchName}
                    </p>
                    <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
                      {groupedByBatch[batchName]?.length} trip
                    </p>
                  </>
                )}
              </div>
              <button
                style={{
                  background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: 8,
                  color: '#374151', fontWeight: 600, padding: '9px 16px', fontSize: 12,
                  cursor: 'pointer', transition: 'background .15s'
                }}
                onClick={handleChangeTripSelection}
                type="button"
              >
                Ubah Trip
              </button>
            </div>
          </div>

          {/* Expenses Card */}
          <div style={s.card}>
            <h3 style={s.sectionTitle}>Pengeluaran Vendor</h3>

            <div style={s.expensesGrid}>
              {vendorExpenses.map((exp, idx) => (
                <div key={`vendor-${idx}`} style={s.expenseCard}>
                  <div style={s.expenseInner}>
                    <div style={s.expenseTypeRow}>
                      <div style={s.formGroup}>
                        <label style={s.label}>Vendor</label>
                        <select
                          value={exp.vendor_id}
                          onChange={e => updateVendorExpense(idx, 'vendor_id', e.target.value)}
                          style={s.input}
                        >
                          <option value="">-- Pilih Vendor --</option>
                          {vendors.map(v => (
                            <option key={v.id} value={v.id}>{v.vendor_name}</option>
                          ))}
                        </select>
                      </div>
                      <div style={s.formGroup}>
                        <label style={s.label}>Penyewa</label>
                        <select
                          value={exp.employee_id}
                          onChange={e => updateVendorExpense(idx, 'employee_id', e.target.value)}
                          style={s.input}
                        >
                          <option value="">-- Pilih Tim --</option>
                          {employees.map(e => (
                            <option key={e.id} value={e.id}>{e.full_name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div style={s.expenseMainRow}>
                      <div style={s.formGroup}>
                        <label style={s.label}>Jumlah (Rp)</label>
                        <input
                          type="text"
                          value={exp.amount ? formatRupiah(exp.amount) : ''}
                          onChange={e => updateVendorExpense(idx, 'amount', e.target.value.replace(/\D/g, ''))}
                          placeholder="0"
                          style={s.input}
                        />
                      </div>
                      <div style={s.formGroup}>
                        <label style={s.label}>Tanggal</label>
                        <input
                          type="date"
                          value={exp.expense_date}
                          onChange={e => updateVendorExpense(idx, 'expense_date', e.target.value)}
                          style={s.input}
                        />
                      </div>
                    </div>
                  </div>

                  {vendorExpenses.length > 1 && (
                    <button
                      style={s.deleteBtn}
                      onClick={() => removeVendorExpense(idx)}
                      type="button"
                      title="Hapus pengeluaran"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add Vendor Expense Button */}
            <button
              style={{ ...s.addBtn, marginTop: 12 }}
              onClick={addVendorExpense}
              type="button"
            >
              <Plus size={16} /> Tambah Vendor
            </button>
          </div>

          {/* Custom Expenses Card */}
          <div style={s.card}>
            <h3 style={s.sectionTitle}>Pengeluaran Custom</h3>

            <div style={s.expensesGrid}>
              {customExpenses.map((exp, idx) => (
                <div key={`custom-${idx}`} style={s.expenseCard}>
                  <div style={s.expenseInner}>
                    <div style={s.formGroup}>
                      <label style={s.label}>Kategori (Rokok, Snack, dll)</label>
                      <input
                        type="text"
                        value={exp.custom_category}
                        onChange={e => updateCustomExpense(idx, 'custom_category', e.target.value)}
                        placeholder="Contoh: Rokok, Snack, Transport"
                        style={s.input}
                      />
                    </div>

                    <div style={s.expenseMainRow}>
                      <div style={s.formGroup}>
                        <label style={s.label}>Jumlah (Rp)</label>
                        <input
                          type="text"
                          value={exp.amount ? formatRupiah(exp.amount) : ''}
                          onChange={e => updateCustomExpense(idx, 'amount', e.target.value.replace(/\D/g, ''))}
                          placeholder="0"
                          style={s.input}
                        />
                      </div>
                      <div style={s.formGroup}>
                        <label style={s.label}>Tanggal</label>
                        <input
                          type="date"
                          value={exp.expense_date}
                          onChange={e => updateCustomExpense(idx, 'expense_date', e.target.value)}
                          style={s.input}
                        />
                      </div>
                    </div>
                  </div>

                  {customExpenses.length > 1 && (
                    <button
                      style={s.deleteBtn}
                      onClick={() => removeCustomExpense(idx)}
                      type="button"
                      title="Hapus pengeluaran"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add Custom Expense Button */}
            <button
              style={{ ...s.addBtn, marginTop: 12 }}
              onClick={addCustomExpense}
              type="button"
            >
              <Plus size={16} /> Tambah Custom
            </button>
          </div>

          {/* Salary Expenses Card */}
          <div style={s.card}>
            <h3 style={s.sectionTitle}>Pengeluaran Gaji</h3>

            <div style={s.expensesGrid}>
              {salaryExpenses.map((exp, idx) => (
                <div key={`salary-${idx}`} style={s.expenseCard}>
                  <div style={s.expenseInner}>
                    <div style={s.expenseTypeRow}>
                      <div style={s.formGroup}>
                        <label style={s.label}>Tim</label>
                        <select
                          value={exp.employee_id}
                          onChange={e => updateSalaryExpense(idx, 'employee_id', e.target.value)}
                          style={s.input}
                        >
                          <option value="">-- Pilih Tim --</option>
                          {employees.map(e => (
                            <option key={e.id} value={e.id}>{e.full_name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div style={s.formGroup}>
                      <label style={s.label}>Keterangan</label>
                      <input
                        type="text"
                        value={exp.keterangan}
                        onChange={e => updateSalaryExpense(idx, 'keterangan', e.target.value)}
                        placeholder="Contoh: Gaji Bulan Januari"
                        style={s.input}
                      />
                    </div>

                    <div style={s.expenseMainRow}>
                      <div style={s.formGroup}>
                        <label style={s.label}>Jumlah (Rp)</label>
                        <input
                          type="text"
                          value={exp.amount ? formatRupiah(exp.amount) : ''}
                          onChange={e => updateSalaryExpense(idx, 'amount', e.target.value.replace(/\D/g, ''))}
                          placeholder="0"
                          style={s.input}
                        />
                      </div>
                      <div style={s.formGroup}>
                        <label style={s.label}>Tanggal</label>
                        <input
                          type="date"
                          value={exp.expense_date}
                          onChange={e => updateSalaryExpense(idx, 'expense_date', e.target.value)}
                          style={s.input}
                        />
                      </div>
                    </div>
                  </div>

                  {salaryExpenses.length > 1 && (
                    <button
                      style={s.deleteBtn}
                      onClick={() => removeSalaryExpense(idx)}
                      type="button"
                      title="Hapus pengeluaran"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add Salary Expense Button */}
            <button
              style={{ ...s.addBtn, marginTop: 12 }}
              onClick={addSalaryExpense}
              type="button"
            >
              <Plus size={16} /> Tambah Gaji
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
              ← Kembali
            </button>
            <button
              style={s.btn('primary')}
              onClick={handleSave}
              disabled={loading}
              type="button"
            >
              {loading ? 'Menyimpan...' : <><Check size={16} /> Simpan Pengeluaran</>}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
