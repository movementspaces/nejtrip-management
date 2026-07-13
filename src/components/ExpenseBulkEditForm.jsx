import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

const BLUE = '#1e9dbf';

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
  expenseTypeRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  expenseMainRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },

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
};

export function ExpenseBulkEditForm({ 
  expenses = [], 
  trip = null, 
  category = null,
  type = 'trip', 
  vendors = [], 
  employees = [], 
  loading = false, 
  message = '', 
  onSave = () => {}, 
  onCancel = () => {} 
}) {
  // Get unique custom categories from expenses for autocomplete
  const existingCategories = [...new Set(
    expenses
      .filter(e => !e.vendor_id && e.expense_category && !String(e.expense_category || '').toLowerCase().includes('gaji'))
      .map(e => e.expense_category)
  )].sort();

  // Separate expenses into vendor, custom, and salary
  const initialVendor = expenses.filter(e => e.vendor_id).map(e => ({
    id: e.id,
    vendor_id: e.vendor_id,
    employee_id: '',
    amount: e.amount,
    expense_date: e.expense_date,
    notes: e.notes || ''
  }));

  const initialSalary = expenses.filter(e => 
    String(e.expense_category || '').toLowerCase().includes('gaji') || e.approved_by
  ).map(e => {
    const match = e.notes?.match(/^Gaji: ([\w\s]+)(?: - (.+))?$/) || [];
    return {
      id: e.id,
      employee_id: '',
      keterangan: match[2] || '',
      amount: e.amount,
      expense_date: e.expense_date
    };
  });

  const initialCustom = expenses.filter(e => 
    !e.vendor_id && !String(e.expense_category || '').toLowerCase().includes('gaji') && !e.approved_by
  ).map(e => ({
    id: e.id,
    custom_category: e.expense_category,
    amount: e.amount,
    expense_date: e.expense_date,
    notes: e.notes || ''
  }));

  const [vendorExpenses, setVendorExpenses] = useState(initialVendor);
  const [customExpenses, setCustomExpenses] = useState(initialCustom);
  const [salaryExpenses, setSalaryExpenses] = useState(initialSalary);
  const [deletedIds, setDeletedIds] = useState([]);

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
    const exp = vendorExpenses[idx];
    if (exp.id) setDeletedIds(prev => [...prev, exp.id]);
    setVendorExpenses(prev => prev.filter((_, i) => i !== idx));
  };

  const removeCustomExpense = (idx) => {
    const exp = customExpenses[idx];
    if (exp.id) setDeletedIds(prev => [...prev, exp.id]);
    setCustomExpenses(prev => prev.filter((_, i) => i !== idx));
  };

  const removeSalaryExpense = (idx) => {
    const exp = salaryExpenses[idx];
    if (exp.id) setDeletedIds(prev => [...prev, exp.id]);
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
    // Prepare data structure
    const updates = [];
    const inserts = [];

    // Process vendor expenses
    vendorExpenses.forEach(exp => {
      if (!exp.vendor_id) return;
      
      const vendor = vendors.find(v => v.id === exp.vendor_id);
      
      // Use notes from input, or keep existing notes
      const payload = {
        trip_id: trip?.id || null,
        vendor_id: exp.vendor_id,
        expense_category: vendor?.vendor_name,
        amount: Number(exp.amount) || 0,
        expense_date: exp.expense_date || new Date().toISOString().split('T')[0],
        notes: exp.notes || null
      };
      
      if (exp.id) {
        updates.push({ id: exp.id, ...payload });
      } else {
        inserts.push(payload);
      }
    });

    // Process custom expenses
    customExpenses.forEach(exp => {
      if (!exp.custom_category) return;
      
      const payload = {
        trip_id: trip?.id || null,
        vendor_id: null,
        expense_category: exp.custom_category,
        amount: Number(exp.amount) || 0,
        expense_date: exp.expense_date || new Date().toISOString().split('T')[0],
        notes: exp.notes || null
      };
      
      if (exp.id) {
        updates.push({ id: exp.id, ...payload });
      } else {
        inserts.push(payload);
      }
    });

    // Process salary expenses
    salaryExpenses.forEach(exp => {
      if (!exp.employee_id) return;
      
      const employee = employees.find(e => e.id === exp.employee_id);
      let notes = `Gaji: ${employee?.full_name || ''}`;
      if (exp.keterangan) {
        notes += ` - ${exp.keterangan}`;
      }
      
      const payload = {
        trip_id: trip?.id || null,
        vendor_id: null,
        expense_category: 'Gaji',
        amount: Number(exp.amount) || 0,
        expense_date: exp.expense_date || new Date().toISOString().split('T')[0],
        notes: notes || null
      };
      
      if (exp.id) {
        updates.push({ id: exp.id, ...payload });
      } else {
        inserts.push(payload);
      }
    });

    await onSave({ updates, inserts, deletes: deletedIds });
  };

  // Determine which section to show based on category filter
  const showVendor = !category || category === 'vendor';
  const showCustom = !category || category === 'custom';
  const showSalary = !category || category === 'salary';

  return (
    <div style={s.wrapper}>
      {message && <p style={s.message}>{message}</p>}

      {/* Trip Info Card */}
      <div style={s.card}>
        <h3 style={s.sectionTitle}>{type === 'trip' ? 'Trip' : 'Kategori'}</h3>
        <div>
          {type === 'trip' && trip && (
            <>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 4px' }}>
                {trip.trip_code} - {trip.trip_name}
              </p>
              <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
                {trip.trip_type}
              </p>
            </>
          )}
          {type === 'category' && (
            <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>
              {category === 'vendor' ? 'Vendor' : category === 'salary' ? 'Gaji' : 'Custom'}
            </p>
          )}
        </div>
      </div>

      {/* Vendor Expenses */}
      {showVendor && (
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
                        <option value="">-- Pilih Karyawan --</option>
                        {employees.map(e => (
                          <option key={e.id} value={e.id}>{e.full_name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={s.formGroup}>
                    <label style={s.label}>Catatan</label>
                    <input
                      type="text"
                      value={exp.notes || ''}
                      onChange={e => updateVendorExpense(idx, 'notes', e.target.value)}
                      placeholder="Catatan tambahan..."
                      style={s.input}
                    />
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

                <button
                  style={s.deleteBtn}
                  onClick={() => removeVendorExpense(idx)}
                  type="button"
                  title="Hapus pengeluaran"
                >
                  <Trash2 size={18} />
                </button>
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
      )}

      {/* Custom Expenses */}
      {showCustom && (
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
                      list={`custom-categories-${idx}`}
                      value={exp.custom_category}
                      onChange={e => updateCustomExpense(idx, 'custom_category', e.target.value)}
                      placeholder="Contoh: Rokok, Snack, Transport"
                      style={s.input}
                    />
                    <datalist id={`custom-categories-${idx}`}>
                      {existingCategories.map((cat, i) => (
                        <option key={i} value={cat} />
                      ))}
                    </datalist>
                  </div>

                  <div style={s.formGroup}>
                    <label style={s.label}>Catatan</label>
                    <input
                      type="text"
                      value={exp.notes || ''}
                      onChange={e => updateCustomExpense(idx, 'notes', e.target.value)}
                      placeholder="Catatan tambahan..."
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

                <button
                  style={s.deleteBtn}
                  onClick={() => removeCustomExpense(idx)}
                  type="button"
                  title="Hapus pengeluaran"
                >
                  <Trash2 size={18} />
                </button>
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
      )}

      {/* Salary Expenses */}
      {showSalary && (
        <div style={s.card}>
          <h3 style={s.sectionTitle}>Pengeluaran Gaji</h3>

          <div style={s.expensesGrid}>
            {salaryExpenses.map((exp, idx) => (
              <div key={`salary-${idx}`} style={s.expenseCard}>
                <div style={s.expenseInner}>
                  <div style={s.expenseTypeRow}>
                    <div style={s.formGroup}>
                      <label style={s.label}>Karyawan</label>
                      <select
                        value={exp.employee_id}
                        onChange={e => updateSalaryExpense(idx, 'employee_id', e.target.value)}
                        style={s.input}
                      >
                        <option value="">-- Pilih Karyawan --</option>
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

                <button
                  style={s.deleteBtn}
                  onClick={() => removeSalaryExpense(idx)}
                  type="button"
                  title="Hapus pengeluaran"
                >
                  <Trash2 size={18} />
                </button>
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
      )}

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
          {loading ? 'Menyimpan...' : '✓ Simpan Semua Perubahan'}
        </button>
      </div>
    </div>
  );
}
