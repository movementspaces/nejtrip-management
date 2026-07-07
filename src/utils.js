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
export function generateInvoiceHTML(participant, trip, invoiceNumber, invoiceDate, logoDataUrl) {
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
                    <tr>
                        <td colspan="2">${charge.description}</td>
                        <td style="text-align: right;">${formatPrice(charge.amount)}</td>
                    </tr>
                `).join('')
    : '';

  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <link href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700;800&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Google Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; 
            background: #f5f5f5;
        }
        .page { 
            background: white; 
            width: 210mm; 
            height: 297mm; 
            margin: 0 auto; 
            padding: 0;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
        }
        
        .header {
            background: linear-gradient(135deg, #FF9A56 0%, #8B6914 100%);
            padding: 40px 50px;
            color: white;
            position: relative;
            overflow: hidden;
        }
        
        .header-content {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            position: relative;
            z-index: 2;
        }
        
        .header-left {
            flex: 1;
        }
        
        .logo {
            font-size: 32px;
            font-weight: 800;
            margin-bottom: 5px;
            letter-spacing: 3px;
        }
        
        .tagline {
            font-size: 12px;
            opacity: 0.9;
        }
        
        .header-right {
            text-align: right;
            flex: 1;
        }
        
        .invoice-label {
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 5px;
        }
        
        .invoice-number {
            font-size: 24px;
            font-weight: 800;
        }
        
        .content {
            padding: 50px;
        }
        
        .row {
            display: flex;
            margin-bottom: 30px;
            gap: 50px;
        }
        
        .col {
            flex: 1;
        }
        
        .label {
            font-size: 10px;
            font-weight: 700;
            color: #FF9A56;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 8px;
        }
        
        .value {
            font-size: 13px;
            color: #333;
            line-height: 1.6;
            margin-bottom: 15px;
        }
        
        .trip-info {
            background: #fef9e7;
            border-left: 4px solid #FF9A56;
            padding: 15px;
            margin: 30px 0;
            border-radius: 4px;
        }
        
        .trip-info-title {
            font-size: 14px;
            font-weight: 700;
            color: #8B6914;
            margin-bottom: 8px;
        }
        
        .trip-info-text {
            font-size: 12px;
            color: #666;
            line-height: 1.6;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 40px 0;
        }
        
        thead tr {
            background: #f5f5f5;
            border-bottom: 2px solid #FF9A56;
        }
        
        th {
            padding: 12px;
            text-align: left;
            font-size: 11px;
            font-weight: 700;
            color: #8B6914;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        
        th:last-child {
            text-align: right;
        }
        
        tbody tr {
            border-bottom: 1px solid #eee;
        }
        
        tbody tr:last-child {
            border-bottom: 2px solid #FF9A56;
        }
        
        td {
            padding: 12px;
            font-size: 12px;
            color: #333;
        }
        
        td:last-child {
            text-align: right;
            font-weight: 600;
        }
        
        .totals {
            margin: 40px 0;
            text-align: right;
        }
        
        .total-row {
            display: flex;
            justify-content: flex-end;
            gap: 60px;
            margin-bottom: 12px;
            font-size: 12px;
        }
        
        .total-label {
            min-width: 150px;
            text-align: right;
            color: #666;
        }
        
        .total-value {
            min-width: 120px;
            text-align: right;
            font-weight: 600;
        }
        
        .grand-total {
            border-top: 2px solid #FF9A56;
            border-bottom: 2px solid #FF9A56;
            padding: 15px 0;
            margin: 20px 0;
            font-size: 14px;
            font-weight: 800;
            color: #FF9A56;
        }
        
        .remaining {
            font-size: 13px;
            font-weight: 800;
            color: #FF9A56;
            background: #fff9e6;
            padding: 15px;
            border-radius: 4px;
        }
        
        .footer {
            border-top: 1px solid #eee;
            padding: 20px 50px;
            text-align: center;
            font-size: 10px;
            color: #999;
            background: #fafafa;
        }
        
        .bank-section {
            background: #f5f5f5;
            padding: 15px;
            border-radius: 4px;
            margin: 20px 0;
        }
        
        .bank-label {
            font-size: 10px;
            font-weight: 700;
            color: #8B6914;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 10px;
        }
        
        .bank-info {
            font-size: 12px;
            color: #333;
            line-height: 1.8;
        }
    </style>
</head>
<body>
    <div class="page">
        <!-- Header -->
        <div class="header">
            <div class="header-content">
                <div class="header-left">
                    ${logoDataUrl
                      ? `<img src="${logoDataUrl}" alt="Nejtrip" style="height: 56px; width: auto; object-fit: contain; display: block; margin-bottom: 6px;" />`
                      : `<div class="logo">NEJTRIP</div>`
                    }
                    <div class="tagline">Travel Management System</div>
                </div>
                <div class="header-right">
                    <div class="invoice-label">INVOICE</div>
                    <div class="invoice-number">#${invoiceNumber}</div>
                </div>
            </div>
        </div>
        
        <!-- Content -->
        <div class="content">
            <!-- Invoice Info -->
            <div class="row">
                <div class="col">
                    <div class="label">Invoice To</div>
                    <div class="value">
                        <strong>${participant.full_name || 'Peserta'}</strong><br>
                        ${participant.meeting_point || ''}
                    </div>
                </div>
                <div class="col">
                    <div class="label">Invoice Details</div>
                    <div class="value">
                        <strong>Invoice Date:</strong> ${invoiceDateStr}<br>
                        <strong>Trip Dates:</strong> ${tripDateStart} - ${tripDateEnd}
                    </div>
                </div>
            </div>
            
            <!-- Trip Info Box -->
            <div class="trip-info">
                <div class="trip-info-title">${trip.trip_name}</div>
                <div class="trip-info-text">
                    <strong>${trip.trip_type}</strong> • ${trip.trip_category}<br>
                    Duration: ${tripDateStart} - ${tripDateEnd}
                </div>
            </div>
            
            <!-- Items Table -->
            <table>
                <thead>
                    <tr>
                        <th>Description</th>
                        <th style="width: 80px;">Qty</th>
                        <th style="width: 120px;">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>${trip.trip_name || 'Trip Package'}</td>
                        <td style="text-align: center;">1</td>
                        <td>${formatPrice(grandTotal)}</td>
                    </tr>
                    ${additionalChargesRows}
                </tbody>
            </table>
            
            <!-- Totals Section -->
            <div class="totals">
                <div class="total-row">
                    <div class="total-label">Subtotal:</div>
                    <div class="total-value">${formatPrice(grandTotal)}</div>
                </div>
                
                ${totalAdditionalCharges > 0 ? `
                <div class="total-row">
                    <div class="total-label">Additional Charges:</div>
                    <div class="total-value">${formatPrice(totalAdditionalCharges)}</div>
                </div>
                ` : ''}
                
                <div class="total-row grand-total">
                    <div class="total-label">Grand Total:</div>
                    <div class="total-value">${formatPrice(grandTotal + totalAdditionalCharges)}</div>
                </div>
                
                ${dpAmount > 0 ? `
                <div class="total-row">
                    <div class="total-label">Down Payment (DP):</div>
                    <div class="total-value">${formatPrice(dpAmount)}</div>
                </div>
                ` : ''}
                
                <div class="remaining">
                    ${remainingPayment > 0 ? `
                        <strong>Remaining Payment:</strong> ${formatPrice(remainingPayment)}
                    ` : `
                        <strong>Status:</strong> PAID ✓
                    `}
                </div>
            </div>
            
            <!-- Bank Details -->
            <div class="bank-section">
                <div class="bank-label">Bank Transfer Details</div>
                <div class="bank-info">
                    <strong>Account Name:</strong> Fitra Baadilla<br>
                    <strong>Bank:</strong> BRI (Bank Rakyat Indonesia)<br>
                    <strong>Account Number:</strong> 4866 0102 3156 539
                </div>
            </div>
            
            <!-- Notes -->
            ${trip.notes ? `
            <div style="margin: 20px 0; padding: 15px; background: #f9f9f9; border-radius: 4px;">
                <div class="label">Trip Includes</div>
                <div class="trip-info-text">${trip.notes}</div>
            </div>
            ` : ''}
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <p style="margin-bottom: 5px;"><strong>NEJTRIP - Travel Management System</strong></p>
            <p>Thank you for choosing Nejtrip. For inquiries, please contact us.</p>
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

  // Fetch and convert logo to base64 so html2canvas can render it
  let logoDataUrl = null;
  try {
    const response = await fetch('/logo.svg');
    if (response.ok) {
      const svgText = await response.text();
      const base64 = btoa(unescape(encodeURIComponent(svgText)));
      logoDataUrl = `data:image/svg+xml;base64,${base64}`;
    }
  } catch (e) {
    console.warn('Logo fetch failed, using text fallback:', e);
  }

  const invoiceHTML = generateInvoiceHTML(participant, trip, invoiceNumber, invoiceDate, logoDataUrl);
  
  // Create temporary div to render HTML
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = invoiceHTML;
  tempDiv.style.position = 'absolute';
  tempDiv.style.left = '-9999px';
  tempDiv.style.width = '210mm';
  tempDiv.style.background = 'white';
  document.body.appendChild(tempDiv);
  
  try {
    // Force load Google Sans font before rendering
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700;800&display=swap';
    link.rel = 'stylesheet';
    
    // Wait for font to be ready
    await new Promise((resolve) => {
      if (document.fonts) {
        link.onload = () => {
          // Give font time to apply
          setTimeout(() => {
            document.fonts.ready.then(resolve).catch(resolve);
          }, 100);
        };
        link.onerror = resolve;
        document.head.appendChild(link);
      } else {
        document.head.appendChild(link);
        setTimeout(resolve, 500);
      }
    });
    
    // Add a small delay to ensure rendering is complete
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Convert HTML to canvas - use .page class
    const pageElement = tempDiv.querySelector('.page');
    if (!pageElement) {
      throw new Error('Invoice page element not found');
    }
    
    const canvas = await html2canvas(pageElement, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      foreignObjectRendering: false,
    });
    
    // Create PDF from canvas
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });
    
    const imgData = canvas.toDataURL('image/png');
    const imgWidth = 210; // A4 width in mm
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
export function formatInvoiceMessage(participant, trip, invoiceNumber, invoiceDate, dpAmount, remainingPayment) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(price || 0));
  };

  const tripDateStart = new Date(trip.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const tripDateEnd = new Date(trip.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const invoiceDateStr = new Date(invoiceDate || new Date()).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const grandTotal = Number(trip.package_price || participant.package_price || 0);
  
  // Calculate total additional charges
  const additionalChargesArray = participant.additional_charges || [];
  const totalAdditionalCharges = Array.isArray(additionalChargesArray)
    ? additionalChargesArray.reduce((sum, charge) => sum + Number(charge.amount || 0), 0)
    : 0;

  // Build additional charges breakdown
  let additionalChargesText = '';
  if (totalAdditionalCharges > 0 && Array.isArray(additionalChargesArray)) {
    additionalChargesText = additionalChargesArray
      .map(charge => `+ ${charge.description.toUpperCase()}: ${formatPrice(charge.amount)}`)
      .join('\n');
  }

  const message = `
*INVOICE NEJTRIP*

Halo ${participant.full_name || 'Peserta'},

Berikut adalah invoice untuk perjalanan Anda:

*${trip.trip_name}*
${trip.trip_type} | ${trip.trip_category}
${tripDateStart} - ${tripDateEnd}

━━━━━━━━━━━━━━━━━━━━━━━
INVOICE TO: ${participant.full_name}

Number: ${invoiceNumber}
Date: ${invoiceDateStr}

━━━━━━━━━━━━━━━━━━━━━━━

GRAND TOTAL: ${formatPrice(grandTotal)}
${additionalChargesText ? additionalChargesText + '\n' : ''}
${dpAmount > 0 ? `DP (DOWN PAYMENT): ${formatPrice(dpAmount)}\n` : ''}
${remainingPayment > 0 ? `REMAINING PAYMENT: ${formatPrice(remainingPayment)}` : `STATUS: LUNAS ✓`}

━━━━━━━━━━━━━━━━━━━━━━━

*BANK DETAILS*
Fitra Baadilla
BRI 4866 0102 3156 539

━━━━━━━━━━━━━━━━━━━━━━━

Invoice PDF telah dikirimkan. 
Silakan hubungi kami jika ada pertanyaan.

Terima kasih telah memilih Nejtrip!
  `.trim();

  return encodeURIComponent(message);
}

/**
 * Open WhatsApp with invoice message
 * Note: PDF attachment requires WhatsApp Web or Mobile, not available via link
 */
export async function sendInvoiceViaWhatsApp(participant, trip, invoiceNumber, invoiceDate) {
  if (!participant.phone) {
    throw new Error('Nomor telepon peserta tidak tersedia');
  }

  const dpAmount = Number(participant.dp_amount || 0);
  const grandTotal = Number(trip.package_price || participant.package_price || 0);
  const remainingPayment = grandTotal - dpAmount;

  const message = formatInvoiceMessage(participant, trip, invoiceNumber, invoiceDate, dpAmount, remainingPayment);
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
