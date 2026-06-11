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

  // Filter existing trips with this prefix and extract their numbers
  const existingNumbers = (existingTrips || [])
    .filter(t => String(t.trip_code || '').startsWith(prefix + '-'))
    .map(t => {
      const parts = String(t.trip_code || '').split('-');
      const num = parseInt(parts[parts.length - 1], 10);
      return isNaN(num) ? 0 : num;
    });

  // Find the highest number and increment
  const maxNum = existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0;
  const num = String(maxNum + 1).padStart(3, '0');
  
  return `${prefix}-${num}`;
}

export function toWhatsAppUrl(phone, message, participant, trip) {
  if (!phone) return null;
  
  // Normalize: remove all non-digit characters except leading +
  let normalized = String(phone).trim();
  
  // If starts with 0, assume Indonesia, convert to +62
  if (normalized.startsWith('0')) {
    normalized = '+62' + normalized.substring(1);
  }
  
  // If no country code, assume Indonesia
  if (!normalized.startsWith('+')) {
    normalized = '+62' + normalized.replace(/[^0-9]/g, '');
  } else {
    normalized = '+' + normalized.replace(/[^0-9]/g, '');
  }
  
  // Remove leading + for wa.me URL
  const phoneNumber = normalized.replace(/^\+/, '');
  
  // If participant and trip are provided, use formatted message
  let text = message || 'Halo, ada yang bisa saya bantu?';
  
  if (participant && trip) {
    text = `
🎉 *Selamat bergabung dengan Nejtrip!*

Halo ${participant.full_name},

Terima kasih telah mendaftar perjalanan kami! Berikut adalah informasi penting Anda:

📋 *DATA PESERTA*
• Nama: ${participant.full_name}
• Trip: ${trip.trip_name}
• Tanggal: ${new Date(trip.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} - ${new Date(trip.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
• Meeting Point: ${participant.meeting_point}

💰 *INFORMASI PEMBAYARAN*
• Harga Paket: Rp ${Number(participant.package_price || 0).toLocaleString('id-ID')}
• Status: ${participant.participant_status}
• Deadline Pembayaran: ${participant.payment_deadline ? new Date(participant.payment_deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Hubungi kami'}

⚠️ *PENTING*
Pastikan data Anda sudah benar. Jika ada perubahan, segera hubungi kami melalui chat ini.

Terima kasih dan sampai jumpa di trip! 🚀
`.trim();
  }
  
  const encodedText = encodeURIComponent(text);
  return `https://wa.me/${phoneNumber}?text=${encodedText}`;
}

export function isValidWhatsAppLink(url) {
  if (!url) return false;
  const str = String(url).trim();
  // Valid formats: https://chat.whatsapp.com/*, https://wa.me/*, https://whatsapp.com/*, http versions
  const patterns = [
    /^https?:\/\/chat\.whatsapp\.com\/[a-zA-Z0-9\-_]+\/?(\?.*)?$/,
    /^https?:\/\/wa\.me\/[\d+]+(\?.*)?$/,
    /^https?:\/\/whatsapp\.com\/[a-zA-Z0-9\-_]+\/?(\?.*)?$/,
  ];
  return patterns.some(p => p.test(str));
}

export function openWhatsAppLink(url) {
  if (!isValidWhatsAppLink(url)) {
    alert('Link WhatsApp tidak valid. Pastikan format: https://chat.whatsapp.com/... atau https://wa.me/...');
    return false;
  }
  window.open(url, '_blank');
  return true;
}

export function formatMessageNewParticipant(participant, trip) {
  const isLunas = String(participant.participant_status || '').toLowerCase() === 'lunas';
  
  const message = `
*SELAMAT BERGABUNG DENGAN NEJTRIP!*

Halo ${participant.full_name},

Terima kasih telah mendaftar perjalanan kami! Berikut adalah informasi penting Anda:

*DATA PESERTA*
• Nama: ${participant.full_name}
• Trip: ${trip.trip_name}
• Tanggal: ${new Date(trip.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} - ${new Date(trip.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
• Meeting Point: ${participant.meeting_point}

*INFORMASI PEMBAYARAN*
• Harga Paket: Rp ${Number(participant.package_price || 0).toLocaleString('id-ID')}
• Status: ${participant.participant_status}${!isLunas ? `
• Deadline Pembayaran: ${participant.payment_deadline ? new Date(participant.payment_deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Hubungi kami'}` : ''}

*PENTING*
Pastikan data Anda sudah benar. Jika ada perubahan, segera hubungi kami melalui chat ini.

Terima kasih dan sampai jumpa di trip!
`.trim();
  
  return encodeURIComponent(message);
}

export function formatMessageItineraryUpdate(trip, itineraries) {
  const itineraryList = itineraries.map((it, idx) => `${idx + 1}. ${it.notes}`).join('\n');
  
  const message = `
*UPDATE ITINERARY - ${trip.trip_name}*

Halo semua peserta Nejtrip ${trip.trip_name}!

Berikut adalah itinerary terbaru perjalanan kita:

${itineraryList}

*JADWAL*
• Mulai: ${new Date(trip.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
• Selesai: ${new Date(trip.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}

Mohon konfirmasi bahwa Anda sudah menerima update ini.

Jika ada pertanyaan atau perubahan, segera hubungi kami!

Sampai jumpa di lapangan!
`.trim();
  
  return encodeURIComponent(message);
}

export function formatMessageGroupUpdate(trip) {
  const message = `
*INFO PENTING - ${trip.trip_name}*

Halo peserta ${trip.trip_name},

Grup WhatsApp ini adalah tempat kami berbagi informasi penting, update, dan koordinasi untuk trip kita.

*ATURAN GRUP*
• Pastikan notifikasi aktif agar tidak ketinggalan info penting
• Gunakan grup ini untuk koordinasi dan pertanyaan yang berhubungan dengan trip
• Jangan spam atau share hal yang tidak relevan

*HUBUNGI KAMI*
Jika ada pertanyaan, silakan tanyakan di grup ini atau hubungi admin langsung.

Terima kasih dan selamat bergabung!
`.trim();
  
  return encodeURIComponent(message);
}
