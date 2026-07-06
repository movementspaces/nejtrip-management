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


/**
 * Generate invoice data for a participant
 * Returns invoice HTML that can be converted to PDF
 */
export function generateInvoiceHTML(participant, trip, invoiceNumber, invoiceDate) {
  const grandTotal = Number(participant.package_price || 0);
  const dpAmount = Number(participant.dp_amount || 0);
  
  // Calculate total additional charges
  const additionalChargesArray = participant.additional_charges || [];
  const totalAdditionalCharges = Array.isArray(additionalChargesArray)
    ? additionalChargesArray.reduce((sum, charge) => sum + Number(charge.amount || 0), 0)
    : 0;
  
  // Remaining payment = grand total + additional charges - DP
  const remainingPayment = grandTotal + totalAdditionalCharges - dpAmount;
  
  const tripDateStart = new Date(trip.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const tripDateEnd = new Date(trip.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const invoiceDateStr = new Date(invoiceDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  
  const formatPrice = (price) => {
    const num = Number(price || 0);
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(num);
  };

  // Generate additional charges rows for table
  const additionalChargesRows = Array.isArray(additionalChargesArray)
    ? additionalChargesArray.map(charge => `
                    <tr style="background: #fef9e7;">
                        <td>${charge.description || 'Biaya Tambahan'}</td>
                        <td>1</td>
                        <td style="text-align: right;">${formatPrice(charge.amount)}</td>
                        <td style="text-align: right;">${formatPrice(charge.amount)}</td>
                    </tr>
                `).join('')
    : '';

  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .invoice { background: white; padding: 40px; max-width: 800px; margin: 0 auto; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
        .header { text-align: center; border-bottom: 3px solid #f5921e; padding-bottom: 20px; margin-bottom: 30px; }
        .invoice-title { color: #f5921e; font-size: 28px; font-weight: bold; margin: 10px 0; }
        .logo { font-size: 24px; font-weight: bold; color: #f5921e; margin: 0 0 10px; }
        .trip-name { font-size: 18px; font-weight: bold; color: #333; margin: 15px 0 5px; }
        .trip-type { font-size: 12px; color: #666; }
        .content { margin: 30px 0; }
        .row { display: flex; justify-content: space-between; margin: 10px 0; }
        .label { font-weight: bold; color: #333; }
        .value { color: #666; }
        .section-title { font-weight: bold; color: #333; margin-top: 20px; margin-bottom: 10px; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th { background: #f5921e; color: white; padding: 12px; text-align: left; font-size: 12px; font-weight: bold; }
        td { padding: 12px; border-bottom: 1px solid #eee; }
        .total-section { background: #f9f9f9; padding: 20px; margin: 20px 0; border-left: 4px solid #f5921e; }
        .total-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
        .total-amount { font-weight: bold; font-size: 16px; color: #f5921e; }
        .facility-text { font-size: 12px; line-height: 1.6; color: #666; }
        .footer { text-align: center; font-size: 11px; color: #999; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; }
    </style>
</head>
<body>
    <div class="invoice">
        <!-- Header -->
        <div class="header">
            <div class="logo">🌴 NEJTRIP</div>
            <div class="invoice-title">INVOICE</div>
        </div>

        <!-- Trip & Invoice Info -->
        <div class="trip-name">${trip.trip_name || 'Trip'}</div>
        <div class="trip-type">${trip.trip_type || ''} | ${trip.trip_category || ''}</div>

        <div class="content">
            <div class="row">
                <div>
                    <div class="section-title">INVOICE TO:</div>
                    <div class="value">${participant.full_name || 'Peserta'}</div>
                </div>
                <div style="text-align: right;">
                    <div class="row" style="justify-content: flex-end; margin-bottom: 5px;">
                        <span class="label" style="margin-right: 40px;">Number:</span>
                        <span class="value">${invoiceNumber}</span>
                    </div>
                    <div class="row" style="justify-content: flex-end;">
                        <span class="label" style="margin-right: 40px;">Date:</span>
                        <span class="value">${invoiceDateStr}</span>
                    </div>
                </div>
            </div>

            <!-- Items Table -->
            <table>
                <thead>
                    <tr>
                        <th>ITEM DESCRIPTION</th>
                        <th style="width: 60px;">QTY</th>
                        <th style="width: 120px; text-align: right;">PRICE</th>
                        <th style="width: 120px; text-align: right;">TOTAL</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>${trip.trip_name || 'Trip'} (${tripDateStart} - ${tripDateEnd})</td>
                        <td>1</td>
                        <td style="text-align: right;">${formatPrice(grandTotal)}</td>
                        <td style="text-align: right;">${formatPrice(grandTotal)}</td>
                    </tr>
                    ${additionalChargesRows}
                </tbody>
            </table>

            <!-- Facility -->
            ${trip.notes ? `
            <div class="section-title">FACILITY</div>
            <div class="facility-text">${trip.notes}</div>
            ` : ''}

            <!-- Totals -->
            <div class="total-section">
                <div class="total-row">
                    <span>PACKAGE PRICE:</span>
                    <span class="total-amount">${formatPrice(grandTotal)}</span>
                </div>
                ${totalAdditionalCharges > 0 ? `
                <div class="total-row">
                    <span>ADDITIONAL CHARGES:</span>
                    <span class="total-amount">${formatPrice(totalAdditionalCharges)}</span>
                </div>
                ` : ''}
                <div class="total-row" style="border-top: 1px solid #ddd; padding-top: 10px; margin-top: 10px; font-size: 16px;">
                    <span style="font-weight: bold;">GRAND TOTAL:</span>
                    <span class="total-amount">${formatPrice(grandTotal + totalAdditionalCharges)}</span>
                </div>
                ${dpAmount > 0 ? `
                <div class="total-row">
                    <span>DP (DOWN PAYMENT):</span>
                    <span class="total-amount">${formatPrice(dpAmount)}</span>
                </div>
                ` : ''}
                ${remainingPayment > 0 ? `
                <div class="total-row" style="border-top: 1px solid #ddd; padding-top: 10px; margin-top: 10px; color: #f5921e;">
                    <span style="font-weight: bold;">REMAINING PAYMENT:</span>
                    <span class="total-amount">${formatPrice(remainingPayment)}</span>
                </div>
                ` : ''}
                ${remainingPayment <= 0 ? `
                <div class="total-row" style="border-top: 1px solid #ddd; padding-top: 10px; margin-top: 10px; color: #10b981;">
                    <span style="font-weight: bold;">STATUS:</span>
                    <span class="total-amount" style="color: #10b981;">LUNAS ✓</span>
                </div>
                ` : ''}
            </div>
        </div>

        <!-- Footer -->
        <div class="footer">
            <p>Invoice ini berlaku sebagai bukti pembayaran. Untuk informasi lebih lanjut, hubungi Nejtrip.</p>
            <p>Terima kasih telah memilih Nejtrip!</p>
        </div>
    </div>
</body>
</html>
  `.trim();
}

/**
 * Convert invoice HTML to PDF and download/send
 */
export async function generateInvoicePDF(participant, trip, invoiceNumber, invoiceDate) {
  const { jsPDF } = await import('jspdf');
  const html2canvas = (await import('html2canvas')).default;
  
  const invoiceHTML = generateInvoiceHTML(participant, trip, invoiceNumber, invoiceDate);
  
  // Create temporary div to render HTML
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = invoiceHTML;
  tempDiv.style.position = 'absolute';
  tempDiv.style.left = '-9999px';
  tempDiv.style.width = '210mm';
  document.body.appendChild(tempDiv);
  
  try {
    // Convert HTML to canvas
    const canvas = await html2canvas(tempDiv.querySelector('.invoice'), {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
    });
    
    // Create PDF from canvas
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });
    
    const imgData = canvas.toDataURL('image/png');
    const imgWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    
    // Return PDF as blob
    return pdf.output('blob');
  } finally {
    document.body.removeChild(tempDiv);
  }
}


/**
 * Format WhatsApp message with invoice details
 */
export function formatInvoiceMessage(participant, trip, invoiceNumber, dpAmount, remainingPayment) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(price || 0));
  };

  const tripDateStart = new Date(trip.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const tripDateEnd = new Date(trip.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const grandTotal = Number(trip.package_price || participant.package_price || 0);
  
  // Calculate total additional charges
  const additionalChargesArray = participant.additional_charges || [];
  const totalAdditionalCharges = Array.isArray(additionalChargesArray)
    ? additionalChargesArray.reduce((sum, charge) => sum + Number(charge.amount || 0), 0)
    : 0;

  // Build additional charges breakdown
  let additionalChargesText = '';
  if (totalAdditionalCharges > 0 && Array.isArray(additionalChargesArray)) {
    additionalChargesText = '\n*Biaya Tambahan:*\n' + 
      additionalChargesArray
        .map(charge => `• ${charge.description}: ${formatPrice(charge.amount)}`)
        .join('\n');
  }

  const message = `
Halo ${participant.full_name || 'Peserta'},

Berikut adalah *INVOICE* untuk perjalanan Anda:

*${trip.trip_name}*
${tripDateStart} - ${tripDateEnd}

━━━━━━━━━━━━━━━━━━━━━━━━━━━
DETAIL PEMBAYARAN
━━━━━━━━━━━━━━━━━━━━━━━━━━━

*Harga Paket:* ${formatPrice(grandTotal)}${additionalChargesText}
${totalAdditionalCharges > 0 ? `*Total Biaya Tambahan:* ${formatPrice(totalAdditionalCharges)}\n` : ''}
${totalAdditionalCharges > 0 ? `*Total Pembayaran:* ${formatPrice(grandTotal + totalAdditionalCharges)}\n` : ''}
${dpAmount > 0 ? `*DP (Down Payment):* ${formatPrice(dpAmount)}` : ''}
${remainingPayment > 0 ? `*Sisa Pembayaran:* ${formatPrice(remainingPayment)}` : '*Status:* LUNAS ✓'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━

Silakan cek invoice PDF yang terlampir untuk detail lengkap.

Untuk pertanyaan, silakan hubungi kami.

Terima kasih!
  `.trim();

  return encodeURIComponent(message);
}

/**
 * Open WhatsApp with invoice message
 * Note: PDF attachment requires WhatsApp Web or Mobile, not available via link
 */
export async function sendInvoiceViaWhatsApp(participant, trip, invoiceNumber) {
  if (!participant.phone) {
    throw new Error('Nomor telepon peserta tidak tersedia');
  }

  const dpAmount = Number(participant.dp_amount || 0);
  const grandTotal = Number(trip.package_price || participant.package_price || 0);
  const remainingPayment = grandTotal - dpAmount;

  const message = formatInvoiceMessage(participant, trip, invoiceNumber, dpAmount, remainingPayment);
  const phone = toWhatsAppUrl(participant.phone);

  if (!phone) {
    throw new Error('Nomor telepon tidak valid');
  }

  // Open WhatsApp with pre-formatted message
  // User will need to manually attach PDF from their device
  const whatsappUrl = `https://wa.me/${phone}?text=${message}`;
  window.open(whatsappUrl, '_blank');

  // Return instruction text
  return `
Jendela WhatsApp telah dibuka.

Silakan:
1. Paste atau attach invoice PDF ke chat
2. Kirim pesan ke ${participant.full_name}

Catatan: PDF perlu diattach manual karena WhatsApp Web/Link tidak bisa attach file otomatis.
  `.trim();
}
