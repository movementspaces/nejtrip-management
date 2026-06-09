import { money } from './config.js';
import { labelFields } from './config.js';

export function defaultForm(table) {
  return table.columns.reduce((acc, column) => {
    acc[column.name] = column.type === 'boolean' ? false : '';
    return acc;
  }, {});
}

export function normalizePayload(table, form) {
  return table.columns.reduce((payload, column) => {
    const value = form[column.name];
    if (value === '') {
      payload[column.name] = null;
    } else if (['currency', 'number', 'rating'].includes(column.type)) {
      payload[column.name] = Number(value);
    } else if (column.type === 'datetime') {
      payload[column.name] = value ? new Date(value).toISOString() : null;
    } else {
      payload[column.name] = value;
    }
    return payload;
  }, {});
}

export function inputValue(column, value) {
  if (value === null || value === undefined) return column.type === 'boolean' ? false : '';
  if (column.type === 'datetime') return String(value).slice(0, 16);
  return value;
}

export function usernameToEmail(username) {
  const cleanUsername = username.trim().toLowerCase();
  return `${cleanUsername}@nejtrip.local`;
}

export function emailToUsername(email = '') {
  return email.endsWith('@nejtrip.local') ? email.replace('@nejtrip.local', '') : email;
}

export function displayValue(column, value, relationOptions) {
  if (value === null || value === undefined || value === '') return '-';
  if (column.type === 'relation') {
    return relationOptions[column.target]?.find((option) => option.id === value)?.label || value;
  }
  if (column.type === 'currency') return money.format(Number(value || 0));
  if (column.type === 'boolean') return value ? 'Ya' : 'Tidak';
  if (column.type === 'rating') return `${value}/5`;
  if (column.type === 'datetime') return new Date(value).toLocaleString('id-ID');
  // Special handling for notes field: extract kritik and saran (evaluations)
  if (column.name === 'notes' && column.type === 'text') {
    const textValue = String(value);
    // For evaluations: parse Kritik and Saran
    if (textValue.includes('Kritik:')) {
      const parts = textValue.split('\n\n');
      const kritik = parts[0]?.replace('Kritik: ', '') || '';
      const saran = parts[1]?.replace('Saran: ', '') || '';
      const combined = [kritik, saran].filter(Boolean).join(' | ');
      return combined || '-';
    }
    // For itineraries: truncate and show preview with first line
    const lines = textValue.split('\n');
    const preview = lines[0].substring(0, 60);
    return lines.length > 1 ? `${preview}...` : preview || '-';
  }
  return String(value);
}

export function formatRowLabel(tableKey, row) {
  const fields = labelFields[tableKey] || ['id'];
  return fields.map((key) => row[key]).filter(Boolean).join(' - ') || row.id;
}

export function extractBatch(tripName) {
  const m = String(tripName || '').match(/\(?(batch\s*\d+)\)?/i);
  return m ? m[1].replace(/\s+/g, ' ').trim() : null;
}

export function getUniqueExpenses(expenses, trips) {
  const tripMap = Object.fromEntries((trips || []).map(t => [t.id, t]));
  const seen = new Set();
  const unique = [];

  (expenses || []).forEach(e => {
    const trip = tripMap[e.trip_id];
    if (trip && trip.trip_type === 'Via Pelni') {
      const batch = extractBatch(trip.trip_name) || 'Tanpa Batch';
      const key = `${batch}::${e.expense_category}::${e.expense_date}::${e.vendor_id}::${e.amount}::${e.notes}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(e);
      }
    } else {
      unique.push(e);
    }
  });
  return unique;
}

export function buildStats(records) {
  const uniqueExpenses = getUniqueExpenses(records.expenses, records.trips);
  const income = (records.payments || []).reduce((total, row) => total + Number(row.amount || 0), 0);
  const expense = uniqueExpenses.reduce((total, row) => total + Number(row.amount || 0), 0);
  return {
    trips: (records.trips || []).length,
    participants: (records.participants || []).length,
    inventory: (records.inventories || []).length,
    vendors: (records.vendors || []).length,
    employees: (records.employees || []).length,
    income,
    expense,
    cashFlow: income - expense,
  };
}

export function generateTripCode(tripType, tripCategory, existingTrips = []) {
  const typePrefix = {
    'Open Trip':    'OT',
    'Via Pelni':    'VP',
    'Via Fastboat': 'VFB',
  }[tripType] || 'OT';

  const catSuffix = {
    'Open Trip':    'OT',
    'Private Trip': 'PT',
  }[tripCategory] || 'OT';

  const prefix = `${typePrefix}-${catSuffix}`;

  const count = (existingTrips || []).filter(t =>
    String(t.trip_code || '').startsWith(prefix + '-')
  ).length;

  const num = String(count + 1).padStart(3, '0');
  return `${prefix}-${num}`;
}

export function toWhatsAppUrl(phone, message) {
  const normalized = String(phone || '').replace(/[^0-9+]/g, '');
  const text = encodeURIComponent(message || 'Halo, ini pengingat pembayaran Anda.');
  return `https://wa.me/${normalized.replace(/^\+/, '')}?text=${text}`;
}
