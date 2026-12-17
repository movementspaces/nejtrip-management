import { money } from './config.js';
import { labelFields } from './config.js';
// Helper function for consistent date formatting: dd-mm-yyyy
export function formatDate(date, options = {}) {
  if (!date) return '-';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '-';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  // If format option is specified
  if (options.format === 'long') {
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return `${d.getDate()} ${monthNames[d.getMonth()]} ${year}`;
  }
  return `${day}-${month}-${year}`;
}
export function defaultForm(table) {
  return table.columns.reduce((acc, column) => {
    // Skip computed columns (virtual/calculated fields)
    if (column.computed) return acc;
    acc[column.name] = column.type === 'boolean' ? false : '';
    return acc;
  }, {});
}
export function normalizePayload(table, form) {
  return table.columns.reduce((payload, column) => {
    // Skip computed columns (virtual/calculated fields)
    if (column.computed) return payload;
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
function colIndexToLetter(idx) {
  let n = idx + 1;
  let letters = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

export async function exportStyledExcel({
  filename,
  sheetName = 'Laporan',
  title = '',
  subtitle = '',
  headers = [],
  rows = [],
  totalRow = null,
  currencyCols = [],
  sumCols = null,
  rowFormulaCols = null,
  textCols = [],
  centerCols = [],
  rightCols = [],
}) {
  const ExcelJS = (await import('exceljs')).default;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Nejtrip Management';
  workbook.created = new Date();

  const safeSheetName = String(sheetName || 'Laporan').replace(/[\\/?*[\]:]/g, '').slice(0, 31) || 'Laporan';
  const sheet = workbook.addWorksheet(safeSheetName, {
    pageSetup: {
      paperSize: 9, // A4
      orientation: 'landscape',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      margins: { left: 0.35, right: 0.35, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 },
    },
  });

  const currencySet = new Set(currencyCols);
  const sumSet = new Set(Array.isArray(sumCols) ? sumCols : currencyCols);
  const textSet = new Set(textCols);
  const centerSet = new Set(centerCols);
  const rightSet = new Set(rightCols);

  const exportDateStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const colCount = Math.max(1, headers.length);
  const lastColLetter = colIndexToLetter(colCount - 1);

  if (title) {
    const r = sheet.addRow([title]);
    sheet.mergeCells(`A${r.number}:${lastColLetter}${r.number}`);
    r.getCell(1).font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF0F172A' } };
    r.height = 24;
  }
  if (subtitle) {
    const r = sheet.addRow([subtitle]);
    sheet.mergeCells(`A${r.number}:${lastColLetter}${r.number}`);
    r.getCell(1).font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FF0369A1' } };
    r.height = 18;
  }
  {
    const r = sheet.addRow([`Diekspor pada: ${exportDateStr}`]);
    sheet.mergeCells(`A${r.number}:${lastColLetter}${r.number}`);
    r.getCell(1).font = { name: 'Calibri', size: 9.5, color: { argb: 'FF64748B' } };
    r.height = 18;
  }

  const headerRow = sheet.addRow(headers);
  headerRow.height = 26;
  headerRow.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0369A1' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FF0284C7' } },
      left: { style: 'thin', color: { argb: 'FF0284C7' } },
      bottom: { style: 'thin', color: { argb: 'FF0284C7' } },
      right: { style: 'thin', color: { argb: 'FF0284C7' } },
    };
  });

  const dataStartRow = headerRow.number + 1;

  rows.forEach((rowVals, rIdx) => {
    const excelRowNum = dataStartRow + rIdx;
    const mappedVals = headers.map((_, cIdx) => {
      if (rowFormulaCols && typeof rowFormulaCols[cIdx] === 'function') {
        return { formula: rowFormulaCols[cIdx](excelRowNum), result: Number(rowVals[cIdx] || 0) };
      }
      if (currencySet.has(cIdx) && rowVals[cIdx] !== '' && rowVals[cIdx] !== null && rowVals[cIdx] !== undefined && !isNaN(Number(rowVals[cIdx]))) {
        return Number(rowVals[cIdx]);
      }
      if (textSet.has(cIdx)) {
        return String(rowVals[cIdx] ?? '-');
      }
      return rowVals[cIdx] ?? '-';
    });

    const row = sheet.addRow(mappedVals);
    const bgArgb = rIdx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF';
    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      const cIdx = colNumber - 1;
      const isCurrency = currencySet.has(cIdx);
      const isText = textSet.has(cIdx);
      const align = centerSet.has(cIdx)
        ? 'center'
        : (rightSet.has(cIdx) || isCurrency ? 'right' : 'left');

      cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF111827' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
      cell.alignment = { horizontal: align, vertical: 'middle', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      };
      if (isCurrency) {
        cell.numFmt = '"Rp "#,##0;-"Rp "#,##0;"Rp "0';
      } else if (isText) {
        cell.numFmt = '@';
      }
    });
  });

  const dataEndRow = dataStartRow + rows.length - 1;

  if (totalRow) {
    const totalVals = headers.map((_, cIdx) => {
      if (rows.length > 0 && sumSet.has(cIdx)) {
        const colLetter = colIndexToLetter(cIdx);
        const fallbackNum = !isNaN(Number(totalRow[cIdx])) ? Number(totalRow[cIdx]) : 0;
        return { formula: `SUM(${colLetter}${dataStartRow}:${colLetter}${dataEndRow})`, result: fallbackNum };
      }
      return totalRow[cIdx] ?? '';
    });

    const tRow = sheet.addRow(totalVals);
    tRow.height = 22;
    tRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      const cIdx = colNumber - 1;
      const isCurrency = currencySet.has(cIdx);
      const align = centerSet.has(cIdx)
        ? 'center'
        : (rightSet.has(cIdx) || isCurrency ? 'right' : 'left');

      cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FF0F172A' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
      cell.alignment = { horizontal: align, vertical: 'middle', wrapText: true };
      cell.border = {
        top: { style: 'medium', color: { argb: 'FF334155' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FF334155' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      };
      if (isCurrency) {
        cell.numFmt = '"Rp "#,##0;-"Rp "#,##0;"Rp "0';
      }
    });
  }

  headers.forEach((h, colIdx) => {
    let maxLen = String(h || '').length;
    rows.forEach(r => {
      const cellLen = String(r[colIdx] ?? '').length;
      if (cellLen > maxLen) maxLen = cellLen;
    });
    if (totalRow && totalRow[colIdx] !== undefined) {
      const tLen = String(totalRow[colIdx] ?? '').length;
      if (tLen > maxLen) maxLen = tLen;
    }
    if (currencySet.has(colIdx)) maxLen = Math.max(maxLen + 4, 16);
    sheet.getColumn(colIdx + 1).width = Math.min(42, Math.max(10, maxLen + 3));
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const baseName = String(filename || 'laporan').replace(/\.(csv|xls|xlsx)$/i, '');
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${baseName}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

const PARTICIPANT_EXTRA_PREFIXES = {
  fins_size: 'Nomer Fins: ',
  departure_flight: 'Keberangkatan: ',
  return_flight: 'Kepulangan (Add-On Pesawat): ',
};

export function extractParticipantExtraField(row, fieldName) {
  if (!row) return '';
  if (row[fieldName]) return String(row[fieldName]);
  const prefix = PARTICIPANT_EXTRA_PREFIXES[fieldName];
  if (!prefix || !row.additional_charges) return '';
  try {
    const charges = typeof row.additional_charges === 'string'
      ? JSON.parse(row.additional_charges)
      : row.additional_charges;
    if (!Array.isArray(charges)) return '';
    const found = charges.find(c => typeof c?.name === 'string' && c.name.startsWith(prefix));
    return found ? found.name.slice(prefix.length).trim() : '';
  } catch (e) {
    return '';
  }
}

export function displayValue(column, value, relationOptions, row) {
  if ((value === null || value === undefined || value === '') && row && PARTICIPANT_EXTRA_PREFIXES[column.name]) {
    return extractParticipantExtraField(row, column.name) || '-';
  }
  if (value === null || value === undefined || value === '') return '-';
  if (column.type === 'relation') {
    return relationOptions[column.target]?.find((option) => option.id === value)?.label || value;
  }
  if (column.type === 'currency') return money.format(Number(value || 0));
  if (column.type === 'boolean') return value ? 'Ya' : 'Tidak';
  if (column.type === 'rating') return `${value}/5`;
  if (column.type === 'date') {
    // Format: dd-mm-yyyy
    const d = new Date(value);
    if (isNaN(d.getTime())) return '-';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  }
  if (column.type === 'datetime') {
    // Format: dd-mm-yyyy HH:MM
    const d = new Date(value);
    if (isNaN(d.getTime())) return '-';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${day}-${month}-${year} ${hours}:${minutes}`;
  }
  // Special handling for additional_charges: show count and total
  if (column.name === 'additional_charges') {
    try {
      const charges = typeof value === 'string' ? JSON.parse(value) : value;
      if (Array.isArray(charges) && charges.length > 0) {
        const total = charges.reduce((sum, charge) => sum + Number(charge.amount || 0), 0);
        return `${charges.length} item (${money.format(total)})`;
      }
      return '-';
    } catch (e) {
      return '-';
    }
  }
  // Computed column: addons_total (only additional charges total)
  if (column.name === 'addons_total' && row) {
    let additionalTotal = 0;
    try {
      const charges = typeof row.additional_charges === 'string' 
        ? JSON.parse(row.additional_charges) 
        : row.additional_charges;
      if (Array.isArray(charges)) {
        additionalTotal = charges.reduce((sum, charge) => sum + Number(charge.amount || 0), 0);
      }
    } catch (e) {
      // ignore parse errors
    }
    return additionalTotal > 0 ? money.format(additionalTotal) : '-';
  }
  // Computed column: total_price (package_price + additional_charges)
  if (column.name === 'total_price' && row) {
    const packagePrice = Number(row.package_price || 0);
    let additionalTotal = 0;
    try {
      const charges = typeof row.additional_charges === 'string' 
        ? JSON.parse(row.additional_charges) 
        : row.additional_charges;
      if (Array.isArray(charges)) {
        additionalTotal = charges.reduce((sum, charge) => sum + Number(charge.amount || 0), 0);
      }
    } catch (e) {
      // ignore parse errors
    }
    return money.format(packagePrice + additionalTotal);
  }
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
    // For Via Pelni trips with same batch, deduplicate based on key
    if (trip && trip.trip_type === 'Via Pelni') {
      const batch = extractBatch(trip.trip_name) || 'Tanpa Batch';
      const key = `${batch}::${e.expense_category}::${e.expense_date}::${e.vendor_id}::${e.amount}::${e.notes}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(e);
      }
    } else {
      // Include: non-Pelni trip expenses AND operational expenses (trip_id = null)
      unique.push(e);
    }
  });
  console.log('getUniqueExpenses:', {
    total: expenses?.length || 0,
    unique: unique.length,
    operational: unique.filter(e => !e.trip_id).length,
    tripExpenses: unique.filter(e => e.trip_id).length
  });
  return unique;
}
export function buildStats(records) {
  const uniqueExpenses = getUniqueExpenses(records.expenses, records.trips);
  // Calculate expected revenue (what should be received)
  let expectedRevenue = 0;
  (records.participants || []).forEach(participant => {
    const packagePrice = Number(participant.package_price || 0);
    let additionalTotal = 0;
    // Calculate additional charges
    try {
      const charges = typeof participant.additional_charges === 'string' 
        ? JSON.parse(participant.additional_charges) 
        : participant.additional_charges;
      if (Array.isArray(charges)) {
        additionalTotal = charges.reduce((sum, charge) => sum + Number(charge.amount || 0), 0);
      }
    } catch (e) {
      // ignore parse errors
    }
    expectedRevenue += packagePrice + additionalTotal;
  });
  // Actual income from payments received
  const actualIncome = (records.payments || []).reduce((total, row) => total + Number(row.amount || 0), 0);
  // For overall stats, use actual income from payments
  // This is more accurate as it represents actual cash received
  const income = actualIncome;
  const expense = uniqueExpenses.reduce((total, row) => total + Number(row.amount || 0), 0);
  console.log('buildStats:', {
    totalExpenses: uniqueExpenses.length,
    expenseAmount: expense,
    income,
    cashFlow: income - expense,
    operationalExpenses: uniqueExpenses.filter(e => e.expense_type === 'Operasional').length,
    tripExpenses: uniqueExpenses.filter(e => e.expense_type === 'Trip').length
  });
  return {
    trips: (records.trips || []).length,
    participants: (records.participants || []).length,
    inventory: (records.inventories || []).length,
    vendors: (records.vendors || []).length,
    employees: (records.employees || []).length,
    income,
    expense,
    cashFlow: income - expense,
    expectedRevenue,  // Total expected including add-ons
    outstanding: expectedRevenue - actualIncome,  // Amount still unpaid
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
  if (participant && trip) {
    const encodedText = formatMessageNewParticipant(participant, trip);
    return `https://wa.me/${phoneNumber}?text=${encodedText}`;
  }
  const text = message || 'Halo, ada yang bisa saya bantu?';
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
  const statusStr = String(participant.participant_status || '').toLowerCase().trim();
  const isLunas = statusStr === 'lunas';
  const isDP = statusStr === 'dp';
  const formatPrice = (price) => `Rp ${Number(price || 0).toLocaleString('id-ID')}`;



  const packagePrice = Number(participant.package_price || trip.package_price || 0);
  const dpAmount = Number(participant.dp_amount || 0);
  const additionalChargesArray = participant.additional_charges || [];
  const totalAdditionalCharges = Array.isArray(additionalChargesArray)
    ? additionalChargesArray.reduce((sum, charge) => sum + Number(charge.amount || 0), 0)
    : 0;
  const grandTotal = packagePrice + totalAdditionalCharges;
  const remainingPayment = Math.max(0, grandTotal - dpAmount);

  const isPelni = (trip.trip_type && trip.trip_type.includes('Pelni')) || (trip.trip_name && trip.trip_name.includes('Pelni'));
  const bankName = isPelni ? 'Bank Jago' : 'BRI';
  const accountName = isPelni ? 'Moch Robby Iskandar' : 'Fitra Baadilla';
  const accountNumber = isPelni ? '1004 1864 6434' : '4866 0102 3156 539';

  // Section: RINCIAN BIAYA
  let rincianBiayaLines = [
    `- Harga Paket   : ${formatPrice(grandTotal)}`
  ];
  if (totalAdditionalCharges > 0) {
    rincianBiayaLines = [
      `- Harga Paket   : ${formatPrice(packagePrice)}`,
      `- Biaya Tambahan: ${formatPrice(totalAdditionalCharges)}`,
      `- Total Tagihan : ${formatPrice(grandTotal)}`
    ];
  }

  if (!isDP && !isLunas) {
    const plannedDp = dpAmount >= 1000000 ? dpAmount : 1000000;
    rincianBiayaLines.push(`- ${dpAmount >= 1000000 ? 'Pilihan DP' : 'DP Minimal'}    : ${formatPrice(plannedDp)}`);
    rincianBiayaLines.push(`- Sisa Pelunasan: ${formatPrice(Math.max(0, grandTotal - plannedDp))}`);
    rincianBiayaLines.push(`- Status        : *SEGERA LAKUKAN DP*`);
  } else if (isDP) {
    rincianBiayaLines.push(`- DP Dibayar    : ${formatPrice(dpAmount)}`);
    rincianBiayaLines.push(`- Sisa Pelunasan: ${formatPrice(remainingPayment)}`);
    rincianBiayaLines.push(`- Status        : DP`);
  } else if (isLunas) {
    rincianBiayaLines.push(`- Total Dibayar : ${formatPrice(dpAmount || grandTotal)}`);
    rincianBiayaLines.push(`- Status        : *LUNAS*`);
  }

  const rincianBiayaStr = `*RINCIAN BIAYA*\n${rincianBiayaLines.join('\n')}`;

  // Optional Section: CARA BOOKING TANGGAL (Only for !isDP && !isLunas)
  let caraBookingStr = '';
  if (!isDP && !isLunas) {
    caraBookingStr = `\n\n*CARA BOOKING TANGGAL*\nTanggal keberangkatanmu baru terkunci (fix) setelah DP minimal Rp1.000.000 diterima. Setelah DP masuk, kamu akan otomatis dimasukkan ke *grup keberangkatan*.`;
  }

  // Optional Section: DETAIL REKENING (If not lunas)
  let detailRekeningStr = '';
  if (!isLunas) {
    const instruksiTransfer = isDP && remainingPayment > 0
      ? `\n\nSilakan transfer pelunasan sebesar *${formatPrice(remainingPayment)}* dan kirim bukti transfer ke chat ini ya.`
      : `\n\nSetelah transfer DP, kirim bukti transfer + foto KTP ke chat ini ya.`;

    detailRekeningStr = `\n\n*DETAIL REKENING*\n- Bank          : ${bankName}\n- No. Rekening  : ${accountNumber}\n- Atas Nama     : ${accountName}${instruksiTransfer}`;
  }

  const message = `
*SELAMAT BERGABUNG DENGAN NEJTRIP!*

Halo Kak ${participant.full_name || 'Peserta'},
Terima kasih sudah mendaftar trip bersama kami. Berikut data pendaftaranmu:

*DATA PESERTA*
- Nama          : ${participant.full_name || '-'}
- NIK           : ${participant.id_number || '-'}
- Trip          : ${trip.trip_name || '-'}
- Tanggal       : ${formatDate(trip.start_date, { format: 'long' })} - ${formatDate(trip.end_date, { format: 'long' })}
- Start Point   : ${participant.meeting_point || 'Akan diinformasikan'}

${rincianBiayaStr}${caraBookingStr}${detailRekeningStr}

*PENTING*
Pastikan data Anda sudah sesuai KTP. Kalau ada perubahan tanggal/data, langsung kabari kami di chat ini.

Ditunggu ya, Kak! 🚢
`.trim();

  return encodeURIComponent(message);
}
export function formatMessageItineraryUpdate(trip, itineraries) {
  const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
  const fmtShort = (dStr) => {
    if (!dStr) return '';
    const d = new Date(dStr + 'T00:00:00');
    if (isNaN(d.getTime())) return dStr;
    return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
  };

  const sd = trip?.start_date ? new Date(trip.start_date + 'T00:00:00') : null;
  const ed = trip?.end_date ? new Date(trip.end_date + 'T00:00:00') : null;
  const periodLine = sd && ed
    ? `_(${fmtShort(trip.start_date)} – ${fmtShort(trip.end_date)} ${ed.getFullYear()})_`
    : '';

  const rawNotes = (itineraries || [])
    .map(it => String(it.notes || '').trim())
    .filter(Boolean)
    .join('\n\n');

  // Bersihkan tag [Team: ...] dan rapikan format untuk peserta (versi sederhana)
  const cleanLines = rawNotes
    .split('\n')
    .map(line => line.replace(/\s*\[Team:\s*[^\]]+\]/gi, '').trimEnd())
    .filter(line => {
      const lower = line.toLowerCase();
      // Sembunyikan catatan internal guide/box/boat jika ada di notes
      if (/^[•\-*]?\s*(lunch\s*(box\s*)?guide|dinner\s*(box\s*)?guide|ambil\s*lunch\s*box\s*guide|boat\s*:)/i.test(lower)) {
        return false;
      }
      return true;
    })
    .map(line => {
      const m = line.match(/^(DAY\s*\d+|HARI\s*\d+)(\s*\([^)]*\))?\s*:?$/i);
      if (m) {
        return `\n*${m[1].toUpperCase()}${m[2] ? ' ' + m[2].trim() : ''}*`;
      }
      return line;
    })
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const message = [
    `*ITINERARY ${(trip?.trip_name || 'NEJTRIP').toUpperCase()}*`,
    periodLine,
    '',
    'Halo Sobat Nejtrip! Berikut jadwal perjalanan kita:',
    '',
    cleanLines || '-',
    '',
    '_Note: Itinerary sewaktu-waktu dapat berubah menyesuaikan cuaca dan kondisi di lapangan._',
    'Sampai jumpa di meeting point!',
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n')
    .trim();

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
 * Generate group invoice HTML for multiple participants
 * Used when participants have the same group_id
 */
export function generateGroupInvoiceHTML(participants, trip, invoiceNumber, invoiceDate, logoMarkup, customFacilities = null) {
  if (!participants || participants.length === 0) {
    throw new Error('No participants provided for group invoice');
  }
  // Calculate totals
  // Calculate totals
  const totalPackagePrice = participants.reduce((sum, p) => sum + Number(p.package_price || 0), 0);
  const totalDpAmount = participants.reduce((sum, p) => sum + Number(p.dp_amount || 0), 0);
  // Calculate total additional charges for all participants
  const totalAdditionalCharges = participants.reduce((sum, p) => {
    const charges = p.additional_charges || [];
    const participantTotal = Array.isArray(charges)
      ? charges.reduce((chargeSum, charge) => chargeSum + Number(charge.amount || 0), 0)
      : 0;
    return sum + participantTotal;
  }, 0);
  const grandTotal = totalPackagePrice + totalAdditionalCharges;
  const remainingPayment = grandTotal - totalDpAmount;
  const tripDateStart = formatDate(trip.start_date, { format: 'long' });
  const tripDateEnd = formatDate(trip.end_date, { format: 'long' });
  const invoiceDateStr = formatDate(invoiceDate, { format: 'long' });
  // Calculate duration in days and nights
  const startDate = new Date(trip.start_date);
  const endDate = new Date(trip.end_date);
  const durationDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
  const nightsCount = durationDays - 1;
  const durationText = nightsCount > 0 ? `${durationDays} hari ${nightsCount} malam` : `${durationDays} hari`;
  const formatPrice = (price) => {
    const num = Number(price || 0);
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(num);
  };
  // Group name or first participant name
  const groupName = participants[0].group_name || `Group - ${participants[0].full_name}`;
  // Generate participant list rows
  const participantRows = participants.map((p, idx) => `
    <tr>
      <td>${idx + 1}. ${p.full_name}</td>
      <td style="text-align: center;">1</td>
      <td>${formatPrice(p.package_price)}</td>
    </tr>
  `).join('');
  // Generate all additional charges rows (exclude zero-amount metadata fallbacks)
  const allAdditionalCharges = [];
  participants.forEach(p => {
    let charges = p.additional_charges || [];
    if (typeof charges === 'string') {
      try { charges = JSON.parse(charges); } catch { charges = []; }
    }
    if (Array.isArray(charges) && charges.length > 0) {
      charges.forEach(charge => {
        const label = charge.description || charge.name || '';
        const amt = Number(charge.amount || 0);
        if (!label && amt <= 0) return;
        if (amt === 0 && (label.startsWith('Nomer Fins:') || label.startsWith('Keberangkatan:') || label.startsWith('Kepulangan '))) return;
        allAdditionalCharges.push({
          description: `${label || 'Tambahan'} (${p.full_name})`,
          amount: amt
        });
      });
    }
  });
  const additionalChargesRows = allAdditionalCharges.map(charge => `
    <tr>
      <td colspan="2">${charge.description}</td>
      <td>${formatPrice(charge.amount)}</td>
    </tr>
  `).join('');
  // Default facilities text with dynamic nights count
  const defaultFacilities = nightsCount > 0 
    ? `Penginapan ${nightsCount} malam, Makan 3x sehari selama trip, Retribusi Wisata, Speed Boat, Alat Snorkeling, Tour Guide, Air mineral selama trip, Dokumentasi (underwater insta 360 x5)`
    : `Makan 3x sehari selama trip, Retribusi Wisata, Speed Boat, Alat Snorkeling, Tour Guide, Air mineral selama trip, Dokumentasi (underwater insta 360 x5)`;
  // Use custom facilities if provided, otherwise fallback to trip notes or default
  const facilitiesText = customFacilities || trip.notes || defaultFacilities;
  // Get meeting points (unique)
  const meetingPoints = [...new Set(participants.map(p => p.meeting_point).filter(Boolean))];
  const meetingPointText = meetingPoints.length > 0 ? meetingPoints.join(', ') : '-';
  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: Arial, Helvetica, sans-serif; 
            background: #f6f7f9;
            color: #252525;
            font-kerning: none;
            text-rendering: auto;
            word-spacing: 0;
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
            background: linear-gradient(135deg, #f88a2b 0%, #8c6815 100%);
            padding: 34px 46px;
            color: white;
            position: relative;
            overflow: hidden;
        }
        .header-content {
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: relative;
            z-index: 2;
            gap: 32px;
        }
        .header-left {
            flex: 1;
        }
        .logo {
            font-size: 30px;
            font-weight: 800;
            margin-bottom: 4px;
            letter-spacing: 0;
        }
        .invoice-logo {
            width: 160px;
            height: 60px;
            display: flex;
            align-items: center;
            justify-content: flex-start;
            margin-bottom: 4px;
            overflow: hidden;
        }
        .invoice-logo img {
            width: auto;
            height: 100%;
            max-width: none;
            display: block;
            object-fit: none;
            object-position: -30px center;
        }
        .header-right {
            text-align: right;
            flex: 1;
        }
        .invoice-label {
            font-size: 12.5px;
            font-weight: 700;
            margin-bottom: 6px;
            letter-spacing: 0;
            opacity: 0.9;
        }
        .invoice-number {
            font-size: 25px;
            font-weight: 800;
            line-height: 1.1;
        }
        .content {
            padding: 42px 46px 34px;
        }
        .row {
            display: flex;
            margin-bottom: 26px;
            gap: 42px;
        }
        .col {
            flex: 1;
        }
        .label {
            font-size: 10.5px;
            font-weight: 700;
            color: #e67822;
            letter-spacing: 0;
            margin-bottom: 7px;
        }
        .value {
            font-size: 12.5px;
            color: #333;
            line-height: 1.55;
            margin-bottom: 12px;
        }
        .value strong {
            color: #1f1f1f;
            font-weight: 700;
        }
        .trip-info {
            background: #fff8ed;
            border-left: 3px solid #f08a2c;
            padding: 14px 16px;
            margin: 26px 0 30px;
            border-radius: 4px;
        }
        .trip-info-title {
            font-size: 14.5px;
            font-weight: 700;
            color: #6f5310;
            margin-bottom: 6px;
            line-height: 1.35;
        }
        .trip-info-text {
            font-size: 11.5px;
            color: #595959;
            line-height: 1.55;
        }
        .table-section-title {
            font-size: 12px;
            font-weight: 700;
            color: #735610;
            margin: 24px 0 10px;
            letter-spacing: 0;
        }
        .facilities-section {
            margin: 24px 0;
            padding: 14px 16px;
            background: #fff8ed;
            border-left: 3px solid #f08a2c;
            border-radius: 4px;
        }
        .facilities-title {
            font-size: 11px;
            font-weight: 700;
            color: #735610;
            letter-spacing: 0;
            margin-bottom: 8px;
        }
        .facilities-text {
            font-size: 11.5px;
            color: #595959;
            line-height: 1.65;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 30px 0 28px;
            table-layout: fixed;
        }
        thead tr {
            background: #f7f7f7;
            border-bottom: 1px solid #f08a2c;
        }
        th {
            padding: 10px 12px;
            text-align: left;
            font-size: 10.5px;
            font-weight: 700;
            color: #735610;
            letter-spacing: 0;
        }
        th:last-child {
            text-align: right;
        }
        tbody tr {
            border-bottom: 1px solid #ececec;
        }
        tbody tr:last-child {
            border-bottom: 1px solid #f08a2c;
        }
        td {
            padding: 11px 12px;
            font-size: 11.8px;
            color: #333;
            line-height: 1.45;
            vertical-align: top;
        }
        td:last-child {
            text-align: right;
            font-weight: 600;
        }
        .totals {
            width: 330px;
            margin: 28px 0 26px auto;
        }
        .total-row {
            display: grid;
            grid-template-columns: 1fr 142px;
            column-gap: 18px;
            margin-bottom: 9px;
            font-size: 11.8px;
            line-height: 1.35;
        }
        .total-label {
            text-align: right;
            color: #666;
        }
        .total-value {
            text-align: right;
            font-weight: 600;
            color: #222;
            white-space: nowrap;
        }
        .grand-total {
            border-top: 1px solid #f08a2c;
            border-bottom: 1px solid #f08a2c;
            padding: 12px 0;
            margin: 14px 0 12px;
            font-size: 13px;
            font-weight: 800;
            color: #e67822;
        }
        .grand-total .total-label,
        .grand-total .total-value {
            color: #e67822;
            font-weight: 800;
        }
        .remaining {
            font-size: 12.5px;
            font-weight: 700;
            color: #d96d16;
            background: #fff8ed;
            padding: 12px 14px;
            border-radius: 4px;
            text-align: right;
            line-height: 1.45;
        }
        .remaining-row {
            display: grid;
            grid-template-columns: 1fr 142px;
            column-gap: 18px;
            align-items: baseline;
        }
        .remaining-label {
            color: #d96d16;
            text-align: right;
        }
        .remaining-value {
            color: #d96d16;
            font-weight: 800;
            text-align: right;
            white-space: nowrap;
        }
        .footer {
            border-top: 1px solid #eee;
            padding: 16px 46px;
            text-align: center;
            font-size: 9.5px;
            color: #888;
            background: #fafafa;
            line-height: 1.45;
        }
        .bank-section {
            background: #f7f7f7;
            padding: 14px 16px;
            border-radius: 4px;
            margin: 22px 0 0;
        }
        .bank-label {
            font-size: 10.5px;
            font-weight: 700;
            color: #735610;
            letter-spacing: 0;
            margin-bottom: 8px;
        }
        .bank-info {
            font-size: 11.5px;
            color: #333;
            line-height: 1.65;
        }
        .detail-line,
        .bank-row {
            display: flex;
            align-items: baseline;
            gap: 4px;
            margin-bottom: 4px;
        }
        .detail-label,
        .bank-row-label {
            font-weight: 700;
            color: #222;
            white-space: nowrap;
        }
        .detail-value,
        .bank-row-value {
            color: #333;
        }
        .trip-meta {
            display: flex;
            align-items: baseline;
            gap: 4px;
        }
    </style>
</head>
<body>
    <div class="page">
        <!-- Header -->
        <div class="header">
            <div class="header-content">
                <div class="header-left">
                    ${logoMarkup
                      ? `<div class="invoice-logo" aria-label="Nejtrip">${logoMarkup}</div>`
                      : `<div class="logo">NEJTRIP</div>`
                    }
                </div>
                <div class="header-right">
                    <div class="invoice-label">GROUP INVOICE</div>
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
                        <strong>${groupName}</strong><br>
                        ${participants.length} Peserta<br>
                        Start Point: ${meetingPointText}
                    </div>
                </div>
                <div class="col">
                    <div class="label">Invoice Details</div>
                    <div class="value">
                        <div class="detail-line">
                            <span class="detail-label">Invoice Date :</span>
                            <span class="detail-value">${invoiceDateStr}</span>
                        </div>
                        <div class="detail-line">
                            <span class="detail-label">Trip Dates :</span>
                            <span class="detail-value">${tripDateStart} - ${tripDateEnd}</span>
                        </div>
                    </div>
                </div>
            </div>
            <!-- Trip Info Box -->
            <div class="trip-info">
                <div class="trip-info-title">${trip.trip_name}</div>
                <div class="trip-info-text">
                    <div class="trip-meta"><strong>${trip.trip_type}</strong><span> - </span><span>${trip.trip_category}</span></div>
                    <div class="trip-meta"><strong>Duration :</strong><span>${durationText}</span></div>
                </div>
            </div>
            <!-- Package Table -->
            <div class="table-section-title">Trip Package - Participants</div>
            <table>
                <thead>
                    <tr>
                        <th>Participant Name</th>
                        <th style="width: 70px; text-align: center;">Qty</th>
                        <th style="width: 132px;">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${participantRows}
                </tbody>
            </table>
            ${additionalChargesRows ? `
            <!-- Add-ons Table -->
            <div class="table-section-title">Additional Charges / Add-ons</div>
            <table>
                <thead>
                    <tr>
                        <th>Description</th>
                        <th style="width: 70px; text-align: center;">Qty</th>
                        <th style="width: 132px;">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${additionalChargesRows}
                </tbody>
            </table>
            ` : ''}
            <!-- Facilities Section -->
            <div class="facilities-section">
                <div class="facilities-title">FACILITIES</div>
                <div class="facilities-text">${facilitiesText}</div>
            </div>
            <!-- Totals Section -->
            <div class="totals">
                <div class="total-row">
                    <div class="total-label">Package Total :</div>
                    <div class="total-value">${formatPrice(totalPackagePrice)}</div>
                </div>
                ${totalAdditionalCharges > 0 ? `
                <div class="total-row">
                    <div class="total-label">Add-ons Total :</div>
                    <div class="total-value">${formatPrice(totalAdditionalCharges)}</div>
                </div>
                ` : ''}
                <div class="total-row grand-total">
                    <div class="total-label">Grand Total :</div>
                    <div class="total-value">${formatPrice(grandTotal)}</div>
                </div>
                ${totalDpAmount > 0 ? `
                <div class="total-row">
                    <div class="total-label">Down Payment (DP) :</div>
                    <div class="total-value">${formatPrice(totalDpAmount)}</div>
                </div>
                ` : ''}
                <div class="remaining">
                    ${remainingPayment > 0 ? `
                        <div class="remaining-row">
                            <span class="remaining-label">Remaining Payment :</span>
                            <span class="remaining-value">${formatPrice(remainingPayment)}</span>
                        </div>
                    ` : `
                        <div class="remaining-row">
                            <span class="remaining-label">Status :</span>
                            <span class="remaining-value">PAID</span>
                        </div>
                    `}
                </div>
            </div>
            <!-- Bank Details -->
            <div class="bank-section">
                <div class="bank-label">Bank Transfer Details</div>
                <div class="bank-info">
                    <div class="bank-row">
                        <span class="bank-row-label">Account Name :</span>
                        <span class="bank-row-value">Fitra Baadilla</span>
                    </div>
                    <div class="bank-row">
                        <span class="bank-row-label">Bank :</span>
                        <span class="bank-row-value">BRI (Bank Rakyat Indonesia)</span>
                    </div>
                    <div class="bank-row">
                        <span class="bank-row-label">Account Number :</span>
                        <span class="bank-row-value">4866 0102 3156 539</span>
                    </div>
                    <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb;">
                        <div class="bank-row">
                            <span class="bank-row-label">Account Name :</span>
                            <span class="bank-row-value">R Moch Robby Iskandar</span>
                        </div>
                        <div class="bank-row">
                            <span class="bank-row-label">Bank :</span>
                            <span class="bank-row-value">Bank Jago</span>
                        </div>
                        <div class="bank-row">
                            <span class="bank-row-label">Account Number :</span>
                            <span class="bank-row-value">100418646434</span>
                        </div>
                    </div>
                </div>
            </div>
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
 * Get default facilities text based on trip duration
 */
export function getDefaultFacilities(trip) {
  if (!trip) return '';
  const startDate = new Date(trip.start_date);
  const endDate = new Date(trip.end_date);
  const durationDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
  const nightsCount = durationDays - 1;
  if (nightsCount > 0) {
    return `Penginapan ${nightsCount} malam
Makan 3x sehari selama trip
Retribusi Wisata
Speed Boat
Alat Snorkeling
Tour Guide
Air mineral selama trip
Dokumentasi (underwater insta 360 x5)`;
  } else {
    return `Makan 3x sehari selama trip
Retribusi Wisata
Speed Boat
Alat Snorkeling
Tour Guide
Air mineral selama trip
Dokumentasi (underwater insta 360 x5)`;
  }
}
/**
 * Generate invoice data for a participant
 * Returns invoice HTML that can be converted to PDF
 */
export function generateInvoiceHTML(participant, trip, invoiceNumber, invoiceDate, logoMarkup, customFacilities = null) {
  const grandTotal = Number(participant.package_price || 0);
  const dpAmount = Number(participant.dp_amount || 0);
  // Calculate total additional charges
  const additionalChargesArray = participant.additional_charges || [];
  const totalAdditionalCharges = Array.isArray(additionalChargesArray)
    ? additionalChargesArray.reduce((sum, charge) => sum + Number(charge.amount || 0), 0)
    : 0;
  // Remaining payment = grand total + additional charges - DP
  const remainingPayment = grandTotal + totalAdditionalCharges - dpAmount;
  const tripDateStart = formatDate(trip.start_date, { format: 'long' });
  const tripDateEnd = formatDate(trip.end_date, { format: 'long' });
  const invoiceDateStr = formatDate(invoiceDate, { format: 'long' });
  // Calculate duration in days and nights
  const startDate = new Date(trip.start_date);
  const endDate = new Date(trip.end_date);
  const durationDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
  const nightsCount = durationDays - 1;
  const durationText = nightsCount > 0 ? `${durationDays} hari ${nightsCount} malam` : `${durationDays} hari`;
  const formatPrice = (price) => {
    const num = Number(price || 0);
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(num);
  };
  // Generate additional charges rows for table (exclude zero-amount metadata fallbacks)
  const parsedAdditionalCharges = typeof additionalChargesArray === 'string'
    ? (() => { try { return JSON.parse(additionalChargesArray); } catch { return []; } })()
    : additionalChargesArray;
  const visibleAdditionalCharges = Array.isArray(parsedAdditionalCharges)
    ? parsedAdditionalCharges.filter(charge => {
        const label = charge?.description || charge?.name || '';
        const amt = Number(charge?.amount || 0);
        if (!label && amt <= 0) return false;
        if (amt === 0 && (label.startsWith('Nomer Fins:') || label.startsWith('Keberangkatan:') || label.startsWith('Kepulangan '))) return false;
        return true;
      })
    : [];
  const additionalChargesRows = visibleAdditionalCharges.length > 0
    ? visibleAdditionalCharges.map(charge => `
                    <tr>
                        <td colspan="2">${charge.description || charge.name || 'Tambahan'}</td>
                        <td>${formatPrice(charge.amount)}</td>
                    </tr>
                `).join('')
    : '';
  // Default facilities text with dynamic nights count
  const defaultFacilities = nightsCount > 0 
    ? `Penginapan ${nightsCount} malam, Makan 3x sehari selama trip, Retribusi Wisata, Speed Boat, Alat Snorkeling, Tour Guide, Air mineral selama trip, Dokumentasi (underwater insta 360 x5)`
    : `Makan 3x sehari selama trip, Retribusi Wisata, Speed Boat, Alat Snorkeling, Tour Guide, Air mineral selama trip, Dokumentasi (underwater insta 360 x5)`;
  // Use custom facilities if provided, otherwise fallback to trip notes or default
  const facilitiesText = customFacilities || trip.notes || defaultFacilities;
  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: Arial, Helvetica, sans-serif; 
            background: #f6f7f9;
            color: #252525;
            font-kerning: none;
            text-rendering: auto;
            word-spacing: 0;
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
            background: linear-gradient(135deg, #f88a2b 0%, #8c6815 100%);
            padding: 34px 46px;
            color: white;
            position: relative;
            overflow: hidden;
        }
        .header-content {
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: relative;
            z-index: 2;
            gap: 32px;
        }
        .header-left {
            flex: 1;
        }
        .logo {
            font-size: 30px;
            font-weight: 800;
            margin-bottom: 4px;
            letter-spacing: 0;
        }
        .invoice-logo {
            width: 160px;
            height: 60px;
            display: flex;
            align-items: center;
            justify-content: flex-start;
            margin-bottom: 4px;
            overflow: hidden;
        }
        .invoice-logo img {
            width: auto;
            height: 100%;
            max-width: none;
            display: block;
            object-fit: none;
            object-position: -30px center;
        }
        .header-right {
            text-align: right;
            flex: 1;
        }
        .invoice-label {
            font-size: 12.5px;
            font-weight: 700;
            margin-bottom: 6px;
            letter-spacing: 0;
            opacity: 0.9;
        }
        .invoice-number {
            font-size: 25px;
            font-weight: 800;
            line-height: 1.1;
        }
        .content {
            padding: 42px 46px 34px;
        }
        .row {
            display: flex;
            margin-bottom: 26px;
            gap: 42px;
        }
        .col {
            flex: 1;
        }
        .label {
            font-size: 10.5px;
            font-weight: 700;
            color: #e67822;
            letter-spacing: 0;
            margin-bottom: 7px;
        }
        .value {
            font-size: 12.5px;
            color: #333;
            line-height: 1.55;
            margin-bottom: 12px;
        }
        .value strong {
            color: #1f1f1f;
            font-weight: 700;
        }
        .trip-info {
            background: #fff8ed;
            border-left: 3px solid #f08a2c;
            padding: 14px 16px;
            margin: 26px 0 30px;
            border-radius: 4px;
        }
        .trip-info-title {
            font-size: 14.5px;
            font-weight: 700;
            color: #6f5310;
            margin-bottom: 6px;
            line-height: 1.35;
        }
        .trip-info-text {
            font-size: 11.5px;
            color: #595959;
            line-height: 1.55;
        }
        .table-section-title {
            font-size: 12px;
            font-weight: 700;
            color: #735610;
            margin: 24px 0 10px;
            letter-spacing: 0;
        }
        .facilities-section {
            margin: 24px 0;
            padding: 14px 16px;
            background: #fff8ed;
            border-left: 3px solid #f08a2c;
            border-radius: 4px;
        }
        .facilities-title {
            font-size: 11px;
            font-weight: 700;
            color: #735610;
            letter-spacing: 0;
            margin-bottom: 8px;
        }
        .facilities-text {
            font-size: 11.5px;
            color: #595959;
            line-height: 1.65;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 30px 0 28px;
            table-layout: fixed;
        }
        thead tr {
            background: #f7f7f7;
            border-bottom: 1px solid #f08a2c;
        }
        th {
            padding: 10px 12px;
            text-align: left;
            font-size: 10.5px;
            font-weight: 700;
            color: #735610;
            letter-spacing: 0;
        }
        th:last-child {
            text-align: right;
        }
        tbody tr {
            border-bottom: 1px solid #ececec;
        }
        tbody tr:last-child {
            border-bottom: 1px solid #f08a2c;
        }
        td {
            padding: 11px 12px;
            font-size: 11.8px;
            color: #333;
            line-height: 1.45;
            vertical-align: top;
        }
        td:last-child {
            text-align: right;
            font-weight: 600;
        }
        .totals {
            width: 330px;
            margin: 28px 0 26px auto;
        }
        .total-row {
            display: grid;
            grid-template-columns: 1fr 142px;
            column-gap: 18px;
            margin-bottom: 9px;
            font-size: 11.8px;
            line-height: 1.35;
        }
        .total-label {
            text-align: right;
            color: #666;
        }
        .total-value {
            text-align: right;
            font-weight: 600;
            color: #222;
            white-space: nowrap;
        }
        .grand-total {
            border-top: 1px solid #f08a2c;
            border-bottom: 1px solid #f08a2c;
            padding: 12px 0;
            margin: 14px 0 12px;
            font-size: 13px;
            font-weight: 800;
            color: #e67822;
        }
        .grand-total .total-label,
        .grand-total .total-value {
            color: #e67822;
            font-weight: 800;
        }
        .remaining {
            font-size: 12.5px;
            font-weight: 700;
            color: #d96d16;
            background: #fff8ed;
            padding: 12px 14px;
            border-radius: 4px;
            text-align: right;
            line-height: 1.45;
        }
        .remaining-row {
            display: grid;
            grid-template-columns: 1fr 142px;
            column-gap: 18px;
            align-items: baseline;
        }
        .remaining-label {
            color: #d96d16;
            text-align: right;
        }
        .remaining-value {
            color: #d96d16;
            font-weight: 800;
            text-align: right;
            white-space: nowrap;
        }
        .footer {
            border-top: 1px solid #eee;
            padding: 16px 46px;
            text-align: center;
            font-size: 9.5px;
            color: #888;
            background: #fafafa;
            line-height: 1.45;
        }
        .bank-section {
            background: #f7f7f7;
            padding: 14px 16px;
            border-radius: 4px;
            margin: 22px 0 0;
        }
        .bank-label {
            font-size: 10.5px;
            font-weight: 700;
            color: #735610;
            letter-spacing: 0;
            margin-bottom: 8px;
        }
        .bank-info {
            font-size: 11.5px;
            color: #333;
            line-height: 1.65;
        }
        .detail-line,
        .bank-row {
            display: flex;
            align-items: baseline;
            gap: 4px;
            margin-bottom: 4px;
        }
        .detail-label,
        .bank-row-label {
            font-weight: 700;
            color: #222;
            white-space: nowrap;
        }
        .detail-value,
        .bank-row-value {
            color: #333;
        }
        .trip-meta {
            display: flex;
            align-items: baseline;
            gap: 4px;
        }
    </style>
</head>
<body>
    <div class="page">
        <!-- Header -->
        <div class="header">
            <div class="header-content">
                <div class="header-left">
                    ${logoMarkup
                      ? `<div class="invoice-logo" aria-label="Nejtrip">${logoMarkup}</div>`
                      : `<div class="logo">NEJTRIP</div>`
                    }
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
                        <div class="detail-line">
                            <span class="detail-label">Invoice Date :</span>
                            <span class="detail-value">${invoiceDateStr}</span>
                        </div>
                        <div class="detail-line">
                            <span class="detail-label">Trip Dates :</span>
                            <span class="detail-value">${tripDateStart} - ${tripDateEnd}</span>
                        </div>
                    </div>
                </div>
            </div>
            <!-- Trip Info Box -->
            <div class="trip-info">
                <div class="trip-info-title">${trip.trip_name}</div>
                <div class="trip-info-text">
                    <div class="trip-meta"><strong>${trip.trip_type}</strong><span> - </span><span>${trip.trip_category}</span></div>
                    <div class="trip-meta"><strong>Duration :</strong><span>${durationText}</span></div>
                </div>
            </div>
            <!-- Package Table -->
            <div class="table-section-title">Trip Package</div>
            <table>
                <thead>
                    <tr>
                        <th>Description</th>
                        <th style="width: 70px; text-align: center;">Qty</th>
                        <th style="width: 132px;">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>${trip.trip_name || 'Trip Package'}</td>
                        <td style="text-align: center;">1</td>
                        <td>${formatPrice(grandTotal)}</td>
                    </tr>
                </tbody>
            </table>
            ${additionalChargesRows ? `
            <!-- Add-ons Table -->
            <div class="table-section-title">Additional Charges / Add-ons</div>
            <table>
                <thead>
                    <tr>
                        <th>Description</th>
                        <th style="width: 70px; text-align: center;">Qty</th>
                        <th style="width: 132px;">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${additionalChargesRows}
                </tbody>
            </table>
            ` : ''}
            <!-- Facilities Section -->
            <div class="facilities-section">
                <div class="facilities-title">FACILITIES</div>
                <div class="facilities-text">${facilitiesText}</div>
            </div>
            <!-- Totals Section -->
            <div class="totals">
                <div class="total-row">
                    <div class="total-label">Package Total :</div>
                    <div class="total-value">${formatPrice(grandTotal)}</div>
                </div>
                ${totalAdditionalCharges > 0 ? `
                <div class="total-row">
                    <div class="total-label">Add-ons Total :</div>
                    <div class="total-value">${formatPrice(totalAdditionalCharges)}</div>
                </div>
                ` : ''}
                <div class="total-row grand-total">
                    <div class="total-label">Grand Total :</div>
                    <div class="total-value">${formatPrice(grandTotal + totalAdditionalCharges)}</div>
                </div>
                ${dpAmount > 0 ? `
                <div class="total-row">
                    <div class="total-label">Down Payment (DP) :</div>
                    <div class="total-value">${formatPrice(dpAmount)}</div>
                </div>
                ` : ''}
                <div class="remaining">
                    ${remainingPayment > 0 ? `
                        <div class="remaining-row">
                            <span class="remaining-label">Remaining Payment :</span>
                            <span class="remaining-value">${formatPrice(remainingPayment)}</span>
                        </div>
                    ` : `
                        <div class="remaining-row">
                            <span class="remaining-label">Status :</span>
                            <span class="remaining-value">PAID</span>
                        </div>
                    `}
                </div>
            </div>
            <!-- Bank Details -->
            <div class="bank-section">
                <div class="bank-label">Bank Transfer Details</div>
                <div class="bank-info">
                    <div class="bank-row">
                        <span class="bank-row-label">Account Name :</span>
                        <span class="bank-row-value">Fitra Baadilla</span>
                    </div>
                    <div class="bank-row">
                        <span class="bank-row-label">Bank :</span>
                        <span class="bank-row-value">BRI (Bank Rakyat Indonesia)</span>
                    </div>
                    <div class="bank-row">
                        <span class="bank-row-label">Account Number :</span>
                        <span class="bank-row-value">4866 0102 3156 539</span>
                    </div>
                    <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb;">
                        <div class="bank-row">
                            <span class="bank-row-label">Account Name :</span>
                            <span class="bank-row-value">R Moch Robby Iskandar</span>
                        </div>
                        <div class="bank-row">
                            <span class="bank-row-label">Bank :</span>
                            <span class="bank-row-value">Bank Jago</span>
                        </div>
                        <div class="bank-row">
                            <span class="bank-row-label">Account Number :</span>
                            <span class="bank-row-value">100418646434</span>
                        </div>
                    </div>
                </div>
            </div>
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
  // Import libraries - use default imports for better compatibility
  const jsPDF = (await import('jspdf')).default;
  const html2canvas = (await import('html2canvas')).default;
  // Logo Nejtrip (white version) - inline SVG avoids flaky image loading in html2canvas
  const LOGO_BASE64 = 'PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjE3NyIgdmlld0JveD0iMCAwIDMwMCAxNzciIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxnIGNsaXAtcGF0aD0idXJsKCNjbGlwMF84NThfNSkiPgo8cGF0aCBkPSJNMCA4MC4zMjcxQzQuOTMwNzQgODAuMzI3MSA5Ljg2MTQ4IDgwLjMyNzEgMTQuOTQxNiA4MC4zMjcxQzE1Ljg4NDggODEuNjc0OCAxNi44MjI1IDgzLjAxNTEgMTcuNzIxMyA4NC4zOTA4QzE3Ljg3NDYgODQuNjI0MyAxNy44NzQ2IDg0LjYyNDMgMTguMDMwOSA4NC44NjI2QzE4LjM2MzMgODUuMzY5NSAxOC42OTUzIDg1Ljg3NjYgMTkuMDI3MiA4Ni4zODM4QzE5LjI2NDggODYuNzQ2MiAxOS41MDI0IDg3LjEwODUgMTkuNzQwMSA4Ny40NzA4QzIwLjIzMjIgODguMjIxMiAyMC43MjQzIDg4Ljk3MTggMjEuMjE2MiA4OS43MjI1QzIyLjIzMzUgOTEuMjc0NiAyMy4yNTI2IDkyLjgyNTYgMjQuMjcxOCA5NC4zNzY1QzI0LjYwMzkgOTQuODgxOCAyNC45MzU4IDk1LjM4NzEgMjUuMjY3OCA5NS44OTI0QzI3LjA0MzQgOTguNTk0OSAyOC44MjAzIDEwMS4yOTcgMzAuNTk3NSAxMDMuOTk4QzMyLjY4OSAxMDcuMTc3IDM0Ljc3OSAxMTAuMzU3IDM2Ljg2OCAxMTMuNTM4QzM2Ljk3NjEgMTEzLjcwMiAzNy4wODQyIDExMy44NjcgMzcuMTk1NiAxMTQuMDM3QzM3LjM5NjcgMTE0LjM0MyAzNy41OTc4IDExNC42NDkgMzcuNzk4OCAxMTQuOTU1QzM4LjE5MzYgMTE1LjU1NiAzOC41ODk1IDExNi4xNTYgMzguOTg4MyAxMTYuNzU1QzM5LjEwMzkgOTguNzIzIDM5LjEwMzkgOTguNzIzIDM5LjIyMTggODAuMzI3MUM0NC4xNTI1IDgwLjMyNzEgNDkuMDgzMyA4MC4zMjcxIDU0LjE2MzQgODAuMzI3MUM1NC4xNjM0IDEwMC4yODUgNTQuMTYzNCAxMjAuMjQzIDU0LjE2MzQgMTQwLjgwNkM0OS4yMzI3IDE0MC44MDYgNDQuMzAxOSAxNDAuODA2IDM5LjIyMTggMTQwLjgwNkMzNy4wNzg0IDEzNy44NTggMzcuMDc4NCAxMzcuODU4IDM2LjIzNTEgMTM2LjU2QzM2LjEzNjkgMTM2LjQxIDM2LjAzODggMTM2LjI2IDM1LjkzNzYgMTM2LjEwNkMzNS43MjY1IDEzNS43ODMgMzUuNTE1NiAxMzUuNDYgMzUuMzA1IDEzNS4xMzhDMzQuODQ1NyAxMzQuNDMzIDM0LjM4NDkgMTMzLjczIDMzLjkyNDMgMTMzLjAyN0MzMy42NzU1IDEzMi42NDcgMzMuNDI2OCAxMzIuMjY3IDMzLjE3ODEgMTMxLjg4N0MzMS43NDExIDEyOS42OTEgMzAuMjk3NCAxMjcuNSAyOC44NTMzIDEyNS4zMDlDMjguNDIwMiAxMjQuNjUyIDI3Ljk4NzMgMTIzLjk5NCAyNy41NTQ0IDEyMy4zMzdDMjYuMzk0OSAxMjEuNTc3IDI1LjIzNDcgMTE5LjgxOCAyNC4wNjQgMTE4LjA2NUMyMi41MDAxIDExNS43MjQgMjAuOTU0OCAxMTMuMzcxIDE5LjQwNjYgMTExLjAxOUMxOC45NDkgMTEwLjMyNCAxOC40OTE0IDEwOS42MjkgMTguMDMzNyAxMDguOTM0QzE3Ljc1MTUgMTA4LjUwNiAxNy40NjkzIDEwOC4wNzcgMTcuMTg3MSAxMDcuNjQ5QzE3LjA1OTIgMTA3LjQ1NCAxNi45MzEyIDEwNy4yNiAxNi43OTk0IDEwNy4wNkMxNi42ODgzIDEwNi44OTEgMTYuNTc3MSAxMDYuNzIyIDE2LjQ2MjYgMTA2LjU0OEMxNi4wMzUyIDEwNS45MDIgMTUuNjA0OSAxMDUuMjU3IDE1LjE3NTEgMTA0LjYxMkMxNS4wOTgxIDExNi41NTYgMTUuMDIxIDEyOC41IDE0Ljk0MTYgMTQwLjgwNkMxMC4wMTA5IDE0MC44MDYgNS4wODAxNiAxNDAuODA2IDAgMTQwLjgwNkMwIDEyMC44NDggMCAxMDAuODkgMCA4MC4zMjcxWiIgZmlsbD0id2hpdGUiLz4KPHBhdGggZD0iTTE3Ni45NjUgODAuMzI3MUMyMTMuMDQ4IDgwLjMyNzEgMjEzLjA0OCA4MC4zMjcxIDIxOC45ODggODUuOTMxNEMyMjEuMTkgODguMTg0OSAyMjIuOTE3IDkxLjI1MzkgMjIzLjY1OCA5NC4zMzc3QzIyMy43MDUgOTQuNTMzNCAyMjMuNzUyIDk0LjcyOSAyMjMuODAxIDk0LjkzMDZDMjI0LjgyMyA5OS45ODA0IDIyNC4wMzIgMTA1LjE0OCAyMjEuMzQyIDEwOS41NDhDMjE4LjcwNCAxMTMuMzI0IDIxNS4zMDkgMTE1LjQ2NyAyMTEuMDUxIDExNi45ODhDMjEyLjAzMyAxMTguODEgMjEzLjA0OCAxMjAuNjExIDIxNC4wODYgMTIyLjQwM0MyMTQuMjM4IDEyMi42NjYgMjE0LjM5IDEyMi45MyAyMTQuNTQ3IDEyMy4yMDFDMjE1LjY4OSAxMjUuMTc2IDIxNi44MzcgMTI3LjE0NiAyMTcuOTg4IDEyOS4xMTVDMjE5LjE3IDEzMS4xMzkgMjIwLjMzOSAxMzMuMTcxIDIyMS41MDYgMTM1LjIwNEMyMjIuNDA5IDEzNi43NzEgMjIzLjMzMiAxMzguMzIgMjI0LjMwNiAxMzkuODQzQzIyNC41OTIgMTQwLjMzOSAyMjQuNTkyIDE0MC4zMzkgMjI0LjU5MiAxNDAuODA2QzIxOC45NjcgMTQwLjgwNiAyMTMuMzQzIDE0MC44MDYgMjA3LjU0OSAxNDAuODA2QzIwNi43NzggMTM5LjM0MiAyMDYuMDA4IDEzNy44NzggMjA1LjIxNCAxMzYuMzY5QzIwNC43MzIgMTM1LjUwNSAyMDQuMjQ5IDEzNC42NDQgMjAzLjc1NSAxMzMuNzg2QzIwMi41MTMgMTMxLjYxIDIwMS4zMTggMTI5LjQxMSAyMDAuMTM4IDEyNy4yMDFDMTk5LjA3IDEyNS4yMDcgMTk3Ljk2NSAxMjMuMjM3IDE5Ni44MyAxMjEuMjgxQzE5Ni43MTEgMTIxLjA3NCAxOTYuNTkyIDEyMC44NjggMTk2LjQ3IDEyMC42NTVDMTk2LjM2NiAxMjAuNDc2IDE5Ni4yNjIgMTIwLjI5NyAxOTYuMTU1IDEyMC4xMTJDMTk1Ljg3NiAxMTkuNTU3IDE5NS44NzYgMTE5LjU1NyAxOTUuNDA5IDExOC4xNTZDMTk0LjI1MyAxMTguMTU2IDE5My4wOTcgMTE4LjE1NiAxOTEuOTA3IDExOC4xNTZDMTkxLjkwNyAxMjUuNjMgMTkxLjkwNyAxMzMuMTA1IDE5MS45MDcgMTQwLjgwNkMxODYuOTc2IDE0MC44MDYgMTgyLjA0NSAxNDAuODA2IDE3Ni45NjUgMTQwLjgwNkMxNzYuOTY1IDEyMC44NDggMTc2Ljk2NSAxMDAuODkgMTc2Ljk2NSA4MC4zMjcxWk0xOTEuOTA3IDkyLjcwMzFDMTkxLjkwNyA5Ny41NTc4IDE5MS45MDcgMTAyLjQxMiAxOTEuOTA3IDEwNy40MTRDMTkzLjY2OSAxMDcuNDI5IDE5NS40MzEgMTA3LjQ0MyAxOTcuMjQ3IDEwNy40NThDMTk4LjA3NSAxMDcuNDY4IDE5OC4wNzUgMTA3LjQ2OCAxOTguOTE5IDEwNy40NzdDMTk5LjM2MyAxMDcuNDc5IDE5OS44MDcgMTA3LjQ4MSAyMDAuMjUxIDEwNy40ODNDMjAwLjU4OSAxMDcuNDg4IDIwMC41ODkgMTA3LjQ4OCAyMDAuOTMzIDEwNy40OTNDMjAzLjIwNCAxMDcuNDk0IDIwNS4zMTkgMTA3LjA1NyAyMDYuOTg2IDEwNS40MTRDMjA4LjU5NCAxMDMuNjU3IDIwOS4wMjkgMTAxLjcyNSAyMDkuMDAxIDk5LjM5NDZDMjA4LjgzMyA5Ny4zNTM1IDIwOC4wNTQgOTUuNjc4MiAyMDYuNTQyIDk0LjI5MzlDMjA1LjEyNyA5My4xMzYzIDIwMy41NTkgOTIuNjcxNyAyMDEuNzQgOTIuNjc2NkMyMDEuNTE3IDkyLjY3NjcgMjAxLjI5NCA5Mi42NzY3IDIwMS4wNjUgOTIuNjc2N0MyMDAuNzE5IDkyLjY3ODUgMjAwLjcxOSA5Mi42Nzg1IDIwMC4zNjUgOTIuNjgwM0MyMDAuMTUxIDkyLjY4MDYgMTk5LjkzNiA5Mi42ODA4IDE5OS43MTUgOTIuNjgxQzE5OC45MTcgOTIuNjgyMyAxOTguMTE4IDkyLjY4NTUgMTk3LjMyIDkyLjY4ODVDMTk1LjUzNCA5Mi42OTM0IDE5My43NDcgOTIuNjk4MiAxOTEuOTA3IDkyLjcwMzFaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNNjIuMzM0NyA4MC4zMjcxQzc0LjU4NDUgODAuMzI3MSA4Ni44MzQzIDgwLjMyNzEgOTkuNDU1MyA4MC4zMjcxQzk5LjQ1NTMgODQuMjU3MSA5OS40NTUzIDg4LjE4NzEgOTkuNDU1MyA5Mi4yMzYxQzkyLjEzNjMgOTIuMjM2MSA4NC44MTcyIDkyLjIzNjEgNzcuMjc2NCA5Mi4yMzYxQzc3LjI3NjQgOTYuMTY2MSA3Ny4yNzY0IDEwMC4wOTYgNzcuMjc2NCAxMDQuMTQ1QzgzLjc0NzkgMTA0LjE0NSA5MC4yMTk1IDEwNC4xNDUgOTYuODg3MiAxMDQuMTQ1Qzk2Ljg4NzIgMTA3Ljk5OCA5Ni44ODcyIDExMS44NTEgOTYuODg3MiAxMTUuODIxQzkwLjQxNTYgMTE1LjgyMSA4My45NDQxIDExNS44MjEgNzcuMjc2NCAxMTUuODIxQzc3LjI3NjQgMTIwLjEzNiA3Ny4yNzY0IDEyNC40NTEgNzcuMjc2NCAxMjguODk3Qzg0LjU5NTQgMTI4Ljg5NyA5MS45MTQ1IDEyOC44OTcgOTkuNDU1MyAxMjguODk3Qzk5LjQ1NTMgMTMyLjgyNyA5OS40NTUzIDEzNi43NTcgOTkuNDU1MyAxNDAuODA2Qzg3LjIwNTUgMTQwLjgwNiA3NC45NTU3IDE0MC44MDYgNjIuMzM0NyAxNDAuODA2QzYyLjMzNDcgMTIwLjg0OCA2Mi4zMzQ3IDEwMC44OSA2Mi4zMzQ3IDgwLjMyNzFaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMjUzLjc3NCA4MC4zMjcxQzI4OS4wNzIgODAuMzI3MSAyODkuMDcyIDgwLjMyNzEgMjk1LjM2OCA4Ni40MTk0QzI5OS4yMzggOTAuNTQ0IDMwMC4xNiA5NS43NjU3IDMwMC4wNzEgMTAxLjIyNUMyOTkuOTI0IDEwNS40MjEgMjk4LjQwMSAxMDkuNDE3IDI5NS41NjQgMTEyLjU1MUMyOTUuNDMyIDExMi43MDYgMjk1LjI5OSAxMTIuODYgMjk1LjE2MiAxMTMuMDE4QzI5MC43MDkgMTE3Ljg2IDI4NC4yOTIgMTE4Ljk1NiAyNzguMDU1IDExOS4zMjNDMjc0Ljk3MyAxMTkuMzIzIDI3MS44OTEgMTE5LjMyMyAyNjguNzE2IDExOS4zMjNDMjY4LjcxNiAxMjYuNDEzIDI2OC43MTYgMTMzLjUwMiAyNjguNzE2IDE0MC44MDZDMjYzLjc4NSAxNDAuODA2IDI1OC44NTUgMTQwLjgwNiAyNTMuNzc0IDE0MC44MDZDMjUzLjc3NCAxMjAuODQ4IDI1My43NzQgMTAwLjg5IDI1My43NzQgODAuMzI3MVpNMjgyLjAyMyA4Ni42MzE5QzI4Mi4wMjMgODcuMTcxMyAyODIuMDIzIDg3LjcxMDcgMjgyLjAyMyA4OC4yNjY1QzI4MS43MjYgODguMzI3OCAyODEuNDI5IDg4LjM4OTIgMjgxLjEyMyA4OC40NTI0QzI3OS44OTYgODguNzI1NyAyNzguNzE0IDg5LjA5OTQgMjc3LjUyMSA4OS40OTQyQzI3Ny4zMDEgODkuNTY2MSAyNzcuMDgxIDg5LjYzOCAyNzYuODU1IDg5LjcxMjFDMjc2LjE2IDg5LjkzOTUgMjc1LjQ2NiA5MC4xNjg0IDI3NC43NzEgOTAuMzk3MkMyNzQuMjk3IDkwLjU1MjcgMjczLjgyMyA5MC43MDgxIDI3My4zNDkgOTAuODYzM0MyNzIuMTk0IDkxLjI0MjEgMjcxLjAzOCA5MS42MjE5IDI2OS44ODMgOTIuMDAyNkMyNjkuNzMzIDkxLjgyNyAyNjkuNzMzIDkxLjgyNyAyNjkuNTggOTEuNjQ3OEMyNjkuNDQ5IDkxLjUzMzcgMjY5LjMxOCA5MS40MTk2IDI2OS4xODMgOTEuMzAyMUMyNjguNDQ4IDkxLjM1NjUgMjY4LjQ0OCA5MS4zNTY1IDI2Ny43ODIgOTEuNTM1NkMyNjcuNzgyIDkxLjk5NzkgMjY3Ljc4MiA5Mi40NjAzIDI2Ny43ODIgOTIuOTM2NkMyNjguMDkgOTMuMDEzNyAyNjguMzk5IDkzLjA5MDggMjY4LjcxNiA5My4xNzAyQzI2OC43MTYgOTcuNTYyNSAyNjguNzE2IDEwMS45NTUgMjY4LjcxNiAxMDYuNDhDMjY4LjEzOCAxMDYuNTk2IDI2OC4xMzggMTA2LjU5NiAyNjcuNTQ5IDEwNi43MTRDMjY3LjU0OSAxMDcuMTc2IDI2Ny41NDkgMTA3LjYzOCAyNjcuNTQ5IDEwOC4xMTVDMjY4LjIyNiAxMDguMjczIDI2OC4yMjYgMTA4LjI3MyAyNjguOTUgMTA4LjM0OEMyNjkuMTgxIDEwOC4xMTcgMjY5LjE4MSAxMDguMTE3IDI2OS40MTYgMTA3Ljg4MUMyNzAuODA1IDEwNy45NjMgMjcyLjA3IDEwOC40MTIgMjczLjM4MiAxMDguODUzQzI3My42MDEgMTA4LjkyNSAyNzMuODE5IDEwOC45OTcgMjc0LjA0NSAxMDkuMDcyQzI3NC43NCAxMDkuMzAxIDI3NS40MzQgMTA5LjUzMiAyNzYuMTI4IDEwOS43NjRDMjc2LjgyNiAxMDkuOTk2IDI3Ny41MjQgMTEwLjIyOCAyNzguMjIyIDExMC40NTlDMjc4LjY1NiAxMTAuNjAyIDI3OS4wODkgMTEwLjc0NiAyNzkuNTIyIDExMC44OTFDMjc5LjcxNyAxMTAuOTU2IDI3OS45MTMgMTExLjAyMSAyODAuMTE0IDExMS4wODdDMjgwLjI4NiAxMTEuMTQ1IDI4MC40NTggMTExLjIwMiAyODAuNjM1IDExMS4yNjFDMjgxLjEyNCAxMTEuNDE0IDI4MS4xMjQgMTExLjQxNCAyODEuNzkgMTExLjM4NEMyODEuNzkgMTExLjY5MiAyODEuNzkgMTEyIDI4MS43OSAxMTIuMzE4QzI4Mi4yNTIgMTEyLjQ3MiAyODIuNzE0IDExMi42MjYgMjgzLjE5MSAxMTIuNzg1QzI4My41NzUgMTEyLjI1NSAyODMuNTc1IDExMi4yNTUgMjgzLjg5MSAxMTEuNjE3QzI4My44NDkgMTExLjQ2OCAyODMuODA2IDExMS4zMTggMjgzLjc2MyAxMTEuMTY0QzI4My42NTggMTEwLjY4MyAyODMuNjU4IDExMC42ODMgMjgzLjg1OCAxMTAuMjYyQzI4My45NjUgMTEwLjExOSAyODQuMDczIDEwOS45NzYgMjg0LjE4NCAxMDkuODI5QzI4NC4zMDUgMTA5LjY2NSAyODQuNDI2IDEwOS41MDEgMjg0LjU1MSAxMDkuMzMyQzI4NC43NTEgMTA5LjA2OSAyODQuNzUxIDEwOS4wNjkgMjg0Ljk1NiAxMDguODAxQzI4NS4wOTIgMTA4LjYxOCAyODUuMjI4IDEwOC40MzYgMjg1LjM2OCAxMDguMjQ4QzI4NS42NTcgMTA3Ljg1OSAyODUuOTQ4IDEwNy40NzEgMjg2LjIzOSAxMDcuMDg0QzI4Ni44NDYgMTA2LjI3NiAyODcuNDQ0IDEwNS40NiAyODguMDQxIDEwNC42NDVDMjg5LjgyMSAxMDIuMjIgMjg5LjgyMSAxMDIuMjIgMjkwLjM1NCAxMDEuNTQ5QzI5MC43MDYgMTAxLjEzNSAyOTAuNzA2IDEwMS4xMzUgMjkwLjY2MiAxMDAuNjQyQzI5MS4yMDEgMTAwLjcyIDI5MS43NCAxMDAuNzk3IDI5Mi4yOTYgMTAwLjg3NkMyOTIuODM0IDEwMC4yNDIgMjkyLjgzNCAxMDAuMjQyIDI5Mi42NzUgOTkuNjY0NkMyOTIuNjI3IDk5LjUyNSAyOTIuNTc5IDk5LjM4NTMgMjkyLjUyOSA5OS4yNDE0QzI5Mi4zNTEgOTkuMjA3NyAyOTIuMTczIDk5LjE3NCAyOTEuOTg5IDk5LjEzOTJDMjkxLjAyIDk4LjkzNjIgMjkwLjYwMSA5OC43ODMzIDI5MC4wMzYgOTcuOTc5OUMyODkuOTE3IDk3LjgxMjUgMjg5Ljc5OCA5Ny42NDUxIDI4OS42NzUgOTcuNDcyNkMyODkuNTQ4IDk3LjI5MDUgMjg5LjQyMSA5Ny4xMDg1IDI4OS4yOSA5Ni45MjA5QzI4OS4wMTggOTYuNTM3OCAyODguNzQ2IDk2LjE1NDcgMjg4LjQ3NSA5NS43NzE2QzI4OC4zMzUgOTUuNTczNyAyODguMTk2IDk1LjM3NTggMjg4LjA1MiA5NS4xNzE5QzI4Ny4zNzMgOTQuMjEyNCAyODYuNjgyIDkzLjI2MSAyODUuOTkyIDkyLjMwOTFDMjg1LjYzNSA5MS44MTUzIDI4NS4yNzkgOTEuMzIxNSAyODQuOTI0IDkwLjgyNThDMjg0LjcwMSA5MC41MTgzIDI4NC40NzIgOTAuMjE0NiAyODQuMjM4IDg5LjkxNDhDMjgzLjk0OCA4OS41MzUyIDI4My42ODMgODkuMTM1NCAyODMuNDI0IDg4LjczMzVDMjgzLjYxNCA4Ny44NTc4IDI4My42MTQgODcuODU3OCAyODMuODkxIDg3LjA5ODlDMjgzLjY2IDg2Ljc1MjIgMjgzLjY2IDg2Ljc1MjIgMjgzLjQyNCA4Ni4zOTg0QzI4Mi41NDMgODYuMzI4OCAyODIuNTQzIDg2LjMyODggMjgyLjAyMyA4Ni42MzE5WiIgZmlsbD0id2hpdGUiLz4KPHBhdGggZD0iTTE0OS40MTYgNjcuNzE3MkMxNDkuNjAyIDY3Ljg2NjUgMTQ5Ljc4NyA2OC4wMTU4IDE0OS45NzggNjguMTY5N0MxNTIuNDk4IDcwLjI3NTIgMTU1LjI2OSA3My42MTI1IDE1Ni4yNDEgNzYuNzk0QzE1Ni41MzcgNzcuNzM1IDE1Ni44MjkgNzguNTUxMiAxNTcuMzU0IDc5LjM5MjdDMTU4LjM2NSA3OS44Nzg3IDE1OS4yODEgNzkuODgzMyAxNjAuMzg5IDc5Ljg1OTdDMTYwLjU5OCA3OS44NzM2IDE2MC44MDcgNzkuODg3NCAxNjEuMDIzIDc5LjkwMTdDMTYyLjYwMiA3OS45ODY1IDE2NC4xMSA3OS42MzM0IDE2NS41MjUgNzguOTI1N0MxNjUuNyA3OC40OTMxIDE2NS44NTcgNzguMDUzOCAxNjYuMDA3IDc3LjYxMjJDMTY4LjI0NCA3MS42NTk2IDE3My4wOTUgNjYuNjc0MyAxNzguODMxIDYzLjk4NDZDMTg4LjgyIDU5LjU1MzQgMjAxLjg5MyA2MS4zNDI5IDIxMS44NDggNjUuMTI5NkMyMTcuNTE2IDY3LjM5MzYgMjIxLjY5NSA3MS4yMzU0IDIyNS41MjUgNzUuODkwMUMyMjUuNDQ4IDc2LjA0NDIgMjI1LjM3MSA3Ni4xOTgzIDIyNS4yOTIgNzYuMzU3MUMyMjUuMTc1IDc2LjI3NzYgMjI1LjA1OCA3Ni4xOTgyIDIyNC45MzcgNzYuMTE2M0MyMTkuNDA4IDcyLjU3NCAyMTEuODY4IDcwLjM0NDQgMjA1LjQ0NyA2OS4xMTgzQzIwNS4xNTkgNjkuMDYzIDIwNS4xNTkgNjkuMDYzIDIwNC44NjUgNjkuMDA2NkMxOTUuOTIxIDY3LjM3NjQgMTgzLjk5MiA2Ny43MDQgMTc2LjIyMyA3My4wMTg0QzE3Mi42NDMgNzUuNTY5IDE3MC40MzMgNzguNDQ1MSAxNjkuMDI3IDgyLjY2MThDMTY5LjAwMyA4My4xNTAzIDE2OC45OTMgODMuNjM5NSAxNjguOTkgODQuMTI4NkMxNjguOTg4IDg0LjQzMjEgMTY4Ljk4NiA4NC43MzU2IDE2OC45ODMgODUuMDQ4NEMxNjguOTgyIDg1LjIxMDkgMTY4Ljk4MiA4NS4zNzM1IDE2OC45ODEgODUuNTQxQzE2OC45NzggODYuMDU0MyAxNjguOTczIDg2LjU2NzUgMTY4Ljk2OCA4Ny4wODA4QzE2OC45NTQgODguNTQwNiAxNjguOTQxIDkwLjAwMDQgMTY4LjkzNCA5MS40NjAyQzE2OC44NiAxMDQuMzQ5IDE2OC44NiAxMDQuMzQ5IDE2NC4zNCAxMDkuMDlDMTY0LjAzNCAxMDkuMzkgMTYzLjcyOCAxMDkuNjg4IDE2My40MiAxMDkuOTg0QzE2MS4wNTEgMTEyLjM2NyAxNjAuMDYzIDExNC43MzQgMTU5LjIyMiAxMTcuOTIyQzE1OS4wNjggMTE3LjkyMiAxNTguOTE0IDExNy45MjIgMTU4Ljc1NSAxMTcuOTIyQzE1OC42OTggMTE3LjU3NyAxNTguNjk4IDExNy41NzcgMTU4LjY0MSAxMTcuMjI2QzE1OC4yNDQgMTE1LjExIDE1Ny41ODIgMTEzLjM1NiAxNTYuNTM3IDExMS40NzFDMTU0Ljg0NyAxMDguNDIxIDE1NC4wNDYgMTA1LjQ1MiAxNTQuMDU2IDEwMS45NDFDMTU0LjA1NiAxMDEuNjU2IDE1NC4wNTYgMTAxLjY1NiAxNTQuMDU1IDEwMS4zNjVDMTU0LjA1NCAxMDAuOTU1IDE1NC4wNTMgMTAwLjU0NCAxNTQuMDUzIDEwMC4xMzNDMTU0LjA1MyA5OS4yNTQ4IDE1NC4wNDggOTguMzc2MSAxNTQuMDQzIDk3LjQ5NzRDMTU0LjAzNCA5NS44NjU0IDE1NC4wMjcgOTQuMjMzNCAxNTQuMDI3IDkyLjYwMTNDMTU0LjAyNyA5MS40NjIzIDE1NC4wMjIgOTAuMzIzNCAxNTQuMDEzIDg5LjE4NDVDMTU0LjAxIDg4Ljc1NDIgMTU0LjAxIDg4LjMyMzggMTU0LjAxMiA4Ny44OTM1QzE1NC4wMjggODMuNTA3NiAxNTMuMTM5IDc5LjQwNzMgMTUwLjA2NSA3Ni4wNTUyQzE0NS4yMjYgNzEuNDA2OSAxMzkuMTU4IDY5LjAzODggMTMyLjQ3NiA2OS4wMzA3QzEzMi4yNDEgNjkuMDI1IDEzMi4wMDUgNjkuMDE5MyAxMzEuNzYzIDY5LjAxMzRDMTI2LjM1NCA2OC45OTQgMTIwLjk1MiA3MC40MDA0IDExNS43MSA3MS41ODQ3QzEwNS4yNzYgNzMuOTM3MyAxMDUuMjc2IDczLjkzNzMgMTAwLjkgNzMuODkwNkMxMDAuNjU2IDczLjg4ODkgMTAwLjQxMSA3My44ODcxIDEwMC4xNiA3My44ODUzQzk0LjcwOTYgNzMuNzcwMiA5MS4xMjEgNzEuMjk1OSA4Ny4zMTQzIDY3LjU2NzdDODYuODQyIDY3LjAwOTMgODYuNjA3OSA2Ni41Mzk5IDg2LjM4MTMgNjUuODQ5MkM4Ny4zMDkgNjYuMTI1IDg4LjE2MzggNjYuNDg4MiA4OS4wMzcgNjYuOUM5NC44ODM0IDY5LjU2MTUgMTAxLjA4MiA2Ny40MjMzIDEwNi45MjYgNjUuODQ5MkMxMzcuODA3IDU3LjUzNzMgMTM3LjgwNyA1Ny41MzczIDE0OS40MTYgNjcuNzE3MloiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0xMjkuNTcyIDgwLjMyNzFDMTM0LjU4IDgwLjMyNzEgMTM5LjU4NyA4MC4zMjcxIDE0NC43NDcgODAuMzI3MUMxNDQuNzU4IDg1LjY2MTggMTQ0Ljc2NiA5MC45OTY1IDE0NC43NzEgOTYuMzMxMUMxNDQuNzc0IDk4LjgwODYgMTQ0Ljc3NyAxMDEuMjg2IDE0NC43ODIgMTAzLjc2NEMxNDQuNzg3IDEwNS45MjUgMTQ0Ljc5IDEwOC4wODcgMTQ0Ljc5MSAxMTAuMjQ4QzE0NC43OTIgMTExLjM5MSAxNDQuNzkzIDExMi41MzMgMTQ0Ljc5NiAxMTMuNjc2QzE0NC44NDYgMTMwLjczOCAxNDQuODQ2IDEzMC43MzggMTM5LjE2OSAxMzYuNTkyQzEzNC41MDUgMTQwLjk1MiAxMjguNDUyIDE0MS43MjkgMTIyLjMzMiAxNDEuNTQyQzExNy4wNzggMTQxLjI3NCAxMTIuMDQ2IDEzOS4xNzQgMTA4LjMyNyAxMzUuNDM1QzEwNC41MTkgMTMxLjIxNiAxMDMuNDI0IDEyNi4wNDggMTAzLjQyNCAxMjAuNDkxQzEwOC4zNTUgMTIwLjQ5MSAxMTMuMjg2IDEyMC40OTEgMTE4LjM2NiAxMjAuNDkxQzExOC41OTcgMTIyLjIyNSAxMTguNTk3IDEyMi4yMjUgMTE4LjgzMyAxMjMuOTkzQzExOS40NjQgMTI1LjYxNiAxMjAuMDM4IDEyNi43MjkgMTIxLjYzNCAxMjcuNDk2QzEyMy4yNjIgMTI4LjA5MyAxMjQuOTg4IDEyOC4xODEgMTI2LjYxNiAxMjcuNTAxQzEyOC4xMzcgMTI2LjYyMyAxMjguODcyIDEyNS40MzkgMTI5LjMzOCAxMjMuNzZDMTI5LjM4MyAxMjMuMTQ2IDEyOS40MDUgMTIyLjU1NiAxMjkuNDAzIDEyMS45NDNDMTI5LjQwNSAxMjEuNzY0IDEyOS40MDYgMTIxLjU4NSAxMjkuNDA4IDEyMS40MDFDMTI5LjQxMiAxMjAuODA2IDEyOS40MTIgMTIwLjIxIDEyOS40MTMgMTE5LjYxNEMxMjkuNDE1IDExOS4xODYgMTI5LjQxNyAxMTguNzU4IDEyOS40MiAxMTguMzI5QzEyOS40MjYgMTE3LjE2OSAxMjkuNDMgMTE2LjAwOCAxMjkuNDMzIDExNC44NDdDMTI5LjQzNyAxMTMuNjM0IDEyOS40NDMgMTEyLjQyIDEyOS40NDkgMTExLjIwN0MxMjkuNDYgMTA4LjkwOSAxMjkuNDY4IDEwNi42MTIgMTI5LjQ3NiAxMDQuMzE1QzEyOS40ODUgMTAxLjY5OSAxMjkuNDk3IDk5LjA4MzMgMTI5LjUwOCA5Ni40Njc2QzEyOS41MzIgOTEuMDg3NCAxMjkuNTUzIDg1LjcwNzMgMTI5LjU3MiA4MC4zMjcxWiIgZmlsbD0id2hpdGUiLz4KPHBhdGggZD0iTTE2MC4yNiAxNTAuMzgzQzE2MS4wMzYgMTUwLjY4MyAxNjEuNTU4IDE1MS4xMTggMTYyLjE5OSAxNTEuNjVDMTY5LjA3OCAxNTcuMTM2IDE3Ny42NzcgMTU4LjU0NyAxODYuMjgxIDE1Ny42NzJDMTkwLjU4OSAxNTcuMTY5IDE5NC41NTggMTU1LjkwNyAxOTguNjE5IDE1NC40MzdDMjAxLjE3MyAxNTMuNTEzIDIwMy42ODIgMTUyLjYzNiAyMDYuMzgxIDE1Mi4yNDhDMjA2LjU2IDE1Mi4yMjIgMjA2LjczOCAxNTIuMTk2IDIwNi45MjEgMTUyLjE2OUMyMTcuMDA5IDE1MC43OTcgMjI3LjY5NiAxNTEuODk0IDIzNy40OTMgMTU0LjQxOEMyMzguMDgzIDE1NC41NyAyMzguNjc1IDE1NC43MTggMjM5LjI2OCAxNTQuODY0QzI0MS4wMiAxNTUuMzA2IDI0MS4wMiAxNTUuMzA2IDI0MS42MzQgMTU1LjUxN0MyNDEuNzExIDE1NS42NzEgMjQxLjc4OCAxNTUuODI1IDI0MS44NjggMTU1Ljk4NEMyNDEuNjYyIDE1NS45NTQgMjQxLjY2MiAxNTUuOTU0IDI0MS40NTEgMTU1LjkyM0MyNDAuODE3IDE1NS44MzEgMjQwLjE4MiAxNTUuNzQgMjM5LjU0OCAxNTUuNjQ4QzIzOS4zMzIgMTU1LjYxNyAyMzkuMTE1IDE1NS41ODUgMjM4Ljg5MyAxNTUuNTUzQzIzOC4yNSAxNTUuNDYxIDIzNy42MDggMTU1LjM3MSAyMzYuOTY1IDE1NS4yODRDMjM2Ljc5OCAxNTUuMjYgMjM2LjYzIDE1NS4yMzYgMjM2LjQ1OCAxNTUuMjExQzIyNS40OTUgMTUzLjc5OCAyMTQuOTI4IDE1Ny41MjYgMjA0LjgwNiAxNjEuMjg0QzE5OS4zNTggMTYzLjMwNiAxOTMuOTUyIDE2NC44MTYgMTg4LjE3MSAxNjUuNTU4QzE4Ny45OTMgMTY1LjU4MiAxODcuODE2IDE2NS42MDYgMTg3LjYzMiAxNjUuNjMxQzE4NS42NTIgMTY1Ljg2NyAxODMuNjU1IDE2NS44NDggMTgxLjY2NCAxNjUuODVDMTgxLjQ3MSAxNjUuODUgMTgxLjI3OCAxNjUuODUgMTgxLjA4IDE2NS44NUMxNzguMTc1IDE2NS44NDcgMTc1LjM3MiAxNjUuNzM4IDE3Mi41MjkgMTY1LjA5MUMxNzIuMzUgMTY1LjA1MiAxNzIuMTcxIDE2NS4wMTMgMTcxLjk4NiAxNjQuOTczQzE2OC4xMTEgMTY0LjExNiAxNjQuMzg4IDE2Mi43MTIgMTYwLjk1NyAxNjAuNzEzQzE2MC4zOTIgMTYwLjM2NyAxNjAuMzkyIDE2MC4zNjcgMTU5LjY4OSAxNjAuNDIxQzE1OS4zNzUgMTYwLjYwMyAxNTkuMDcgMTYwLjggMTU4Ljc3IDE2MS4wMDVDMTU1LjQ2IDE2My4wMzkgMTUxLjUzNiAxNjQuMTkyIDE0Ny43ODIgMTY1LjA5MUMxNDcuNjEgMTY1LjEzMyAxNDcuNDM3IDE2NS4xNzUgMTQ3LjI1OSAxNjUuMjE4QzE0MS4zMjggMTY2LjU3IDEzNC4zNDIgMTY2LjE2IDEyOC40MDUgMTY1LjA5MUMxMjguMjAxIDE2NS4wNTcgMTI3Ljk5OCAxNjUuMDIzIDEyNy43ODggMTY0Ljk4OEMxMjIuMDk1IDE2NC4wMjEgMTE2LjYyOCAxNjEuODUgMTExLjIxNiAxNTkuODk1QzEwNi4yMDkgMTU4LjA4OSAxMDEuMTcxIDE1Ni41ODUgOTUuOTUzNCAxNTUuNTE3Qzk1LjY1MjEgMTU1LjQ1NCA5NS4zNTA5IDE1NS4zOTIgOTUuMDQwNSAxNTUuMzI3Qzg5Ljk4MTkgMTU0LjQ3NSA4NC43MTg1IDE1NC45ODUgNzkuNzE3NiAxNTUuOTI1Qzc5LjE0MTYgMTU1Ljk4NCA3OC43NTYzIDE1NS45MyA3OC4yMTAyIDE1NS43NTFDOTIuNzI2OCAxNTAuODYgMTA4Ljk1OSAxNDkuODk0IDEyMy40MjYgMTU1LjEzOUMxMzIuNTQ2IDE1OC40MzIgMTQzLjIxNSAxNTkuMzQxIDE1Mi4yNzkgMTU1LjI2OUMxNTQuMjg0IDE1NC4zMDkgMTU2LjExMyAxNTMuMDI5IDE1Ny44NjkgMTUxLjY3NUMxNTguMDk0IDE1MS41MDMgMTU4LjMxOSAxNTEuMzMxIDE1OC41NTEgMTUxLjE1M0MxNTguODQgMTUwLjkyMSAxNTguODQgMTUwLjkyMSAxNTkuMTM2IDE1MC42ODRDMTU5LjY4OSAxNTAuMzggMTU5LjY4OSAxNTAuMzggMTYwLjI2IDE1MC4zODNaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMTY4LjU2IDEwNC4zNzlDMTY4LjYzNyAxMDQuMzc5IDE2OC43MTQgMTA0LjM3OSAxNjguNzk0IDEwNC4zNzlDMTY4Ljc5MyAxMDQuNTUgMTY4Ljc5MyAxMDQuNzIxIDE2OC43OTMgMTA0Ljg5N0MxNjguNzg2IDEwOS4wNjQgMTY4Ljc4OCAxMTMuMjMxIDE2OC44IDExNy4zOThDMTY4LjgwNiAxMTkuNDE0IDE2OC44MDkgMTIxLjQyOSAxNjguODA0IDEyMy40NDRDMTY4LjggMTI1LjIwMiAxNjguODAyIDEyNi45NTkgMTY4LjgxMSAxMjguNzE2QzE2OC44MTUgMTI5LjY0NiAxNjguODE3IDEzMC41NzYgMTY4LjgxMSAxMzEuNTA1QzE2OC44MDYgMTMyLjM4MiAxNjguODA5IDEzMy4yNTkgMTY4LjgxOCAxMzQuMTM2QzE2OC44MiAxMzQuNjA4IDE2OC44MTUgMTM1LjA3OSAxNjguODA5IDEzNS41NTFDMTY4Ljg0IDEzNy42NTcgMTY5LjM3MiAxMzguOTIgMTcwLjY2MSAxNDAuNTczQzE3MC43NzMgMTQwLjcyOCAxNzAuODg0IDE0MC44ODMgMTcwLjk5OCAxNDEuMDQyQzE3NC42MTQgMTQ1Ljk4MSAxODQuMTg2IDE0OS4xNTIgMTkwLjAwOSAxNTAuMDg2QzE5Mi40NDEgMTUwLjM4NCAxOTQuODUyIDE1MC4zMzUgMTk3LjE5NSAxNDkuNTc3QzE5Ny43ODggMTQ5LjQzNiAxOTguMTA4IDE0OS40OCAxOTguNjc3IDE0OS42OEMxOTAuMTQ0IDE1NC4zMTcgMTc5LjEwMyAxNTUuNTI5IDE2OS43MzIgMTUyLjkzNEMxNjUuNjQ3IDE1MS43MTQgMTYyLjcxOCAxNDkuNzI1IDE2MC4zODkgMTQ2LjE3N0MxNjAuMTU4IDE0NS44NjQgMTU5LjkyNSAxNDUuNTUyIDE1OS42ODkgMTQ1LjI0M0MxNTkuNTk1IDE0NS40MDQgMTU5LjUwMiAxNDUuNTY1IDE1OS40MDUgMTQ1LjczMUMxNTcuMDg4IDE0OS41NjEgMTUzLjkxNyAxNTEuNjc0IDE0OS42NSAxNTIuOTQ5QzE0OS40MjcgMTUzLjAxOCAxNDkuMjA0IDE1My4wODcgMTQ4Ljk3NCAxNTMuMTU5QzE0MC4wNjQgMTU1LjU2OCAxMjkuMzA4IDE1NC4xNTEgMTIxLjE2NyAxNDkuOTEzQzEyMS4wOSAxNDkuNzU5IDEyMS4wMTMgMTQ5LjYwNSAxMjAuOTM0IDE0OS40NDZDMTIzLjI2OCAxNDkuOTEzIDEyMy4yNjggMTQ5LjkxMyAxMjMuNzk2IDE1MC4wNEMxMzAuOTk5IDE1MS4yNDIgMTM5LjkzOSAxNDcuNDY4IDE0NS43NjggMTQzLjQ0OEMxNTAuNDgzIDEzOS45NTggMTUxLjc3NyAxMzUuMDQ0IDE1Mi42MTMgMTI5LjQ4MUMxNTIuNzc5IDEyOC4zMyAxNTIuOTI1IDEyNy4xNzcgMTUzLjA2NCAxMjYuMDIyQzE1My4xMDIgMTI1LjcwOCAxNTMuMTAyIDEyNS43MDggMTUzLjE0MSAxMjUuMzg4QzE1My44MDYgMTE5LjgwNSAxNTMuODM1IDExNC4xOTkgMTUzLjg1MiAxMDguNTgyQzE1NC4wMDYgMTA4LjY1OSAxNTQuMTYgMTA4LjczNiAxNTQuMzE5IDEwOC44MTZDMTU0LjQ2NSAxMDkuNTMxIDE1NC40NjUgMTA5LjUzMSAxNTQuNTUzIDExMC4yMTdDMTU0Ljc4NCAxMTAuMjk0IDE1NS4wMTUgMTEwLjM3MSAxNTUuMjUzIDExMC40NUMxNTUuNDI1IDExMC45MDIgMTU1LjQyNSAxMTAuOTAyIDE1NS41NTkgMTExLjQ4NkMxNTUuODA2IDExMi40MDUgMTU2LjExNiAxMTMuMTAxIDE1Ni42MzkgMTEzLjg5NEMxNTcuODg4IDExNS44NjMgMTU4LjI4OCAxMTguMjMzIDE1OC43NTUgMTIwLjQ5MUMxNTguODE3IDEyMC4yODIgMTU4Ljg4IDEyMC4wNzIgMTU4Ljk0NSAxMTkuODU2QzE2MC4yNTQgMTE1LjY4NyAxNjIuMDUzIDExMi40NTQgMTY1LjIxOSAxMDkuMzg1QzE2Ni4zNDQgMTA4LjI4MyAxNjcuMTQzIDEwNy4xNzcgMTY3Ljg2IDEwNS43OEMxNjcuOTM5IDEwNS42MjkgMTY4LjAxOCAxMDUuNDc4IDE2OC4wOTkgMTA1LjMyM0MxNjguMjU4IDEwNS4wMTEgMTY4LjQxIDEwNC42OTUgMTY4LjU2IDEwNC4zNzlaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMjMwLjY2MSA4MC4zMjcxQzIzNS41OTIgODAuMzI3MSAyNDAuNTIzIDgwLjMyNzEgMjQ1LjYwMyA4MC4zMjcxQzI0NS42MDMgMTAwLjI4NSAyNDUuNjAzIDEyMC4yNDMgMjQ1LjYwMyAxNDAuODA2QzI0MC42NzIgMTQwLjgwNiAyMzUuNzQyIDE0MC44MDYgMjMwLjY2MSAxNDAuODA2QzIzMC42NjEgMTIwLjg0OCAyMzAuNjYxIDEwMC44OSAyMzAuNjYxIDgwLjMyNzFaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNOTUuOTUzNCAxNTkuMDJDOTkuOTc2MiAxNTkuOTYyIDEwMy44MzEgMTYxLjM2MiAxMDcuNzEzIDE2Mi43NTdDMTE3Ljc4MiAxNjYuMzc1IDEyNy44IDE2OS4xMSAxMzguNTc1IDE2OS4xMTlDMTM4Ljc1MSAxNjkuMTE5IDEzOC45MjcgMTY5LjExOSAxMzkuMTA4IDE2OS4xMTlDMTQ1LjkyNSAxNjkuMTEgMTUzLjA0MSAxNjguNDg2IDE1OS4xNjMgMTY1LjIyMkMxNTkuOTIyIDE2NC44NTcgMTU5LjkyMiAxNjQuODU3IDE2MC4zMzQgMTY0LjkwNUMxNjAuOTE1IDE2NS4xMTIgMTYxLjQ3IDE2NS4zNjEgMTYyLjAyOSAxNjUuNjIxQzE2Ny4zMDYgMTY4LjA2NCAxNzIuOTU5IDE2OS4wOCAxNzguNzUzIDE2OS4xMDhDMTc4Ljk4MiAxNjkuMTEgMTc5LjIxMSAxNjkuMTExIDE3OS40NDYgMTY5LjExM0MxODYuNTI0IDE2OS4xNzMgMTg2LjUyNCAxNjkuMTczIDE5My41NDEgMTY4LjM2QzE5My43OTQgMTY4LjMxNSAxOTQuMDQ3IDE2OC4yNyAxOTQuMzA4IDE2OC4yMjNDMjAxLjU1NCAxNjYuODg3IDIwOC40NDggMTY0LjQyMSAyMTUuMzg0IDE2MS45OTRDMjIwLjE0OCAxNjAuMzI4IDIyMC4xNDggMTYwLjMyOCAyMjIuMTIgMTU5LjY4N0MyMjIuNCAxNTkuNTk2IDIyMi42OCAxNTkuNTA0IDIyMi45NjggMTU5LjQxQzIyMy42MzUgMTU5LjI1OCAyMjMuOTYzIDE1OS4yNDMgMjI0LjU5MiAxNTkuNDg3QzIyNC4zNiAxNTkuNTkyIDIyNC4xMjggMTU5LjY5NyAyMjMuODg5IDE1OS44MDVDMjIxLjY5NCAxNjAuODMyIDIxOS44NTMgMTYyLjAyNSAyMTcuOTk5IDE2My41NzlDMjE1LjYyNSAxNjUuNTY4IDIxMy4yIDE2Ny40MDMgMjEwLjU4NCAxNjkuMDZDMjEwLjQ0NyAxNjkuMTQ5IDIxMC4zMSAxNjkuMjM3IDIxMC4xNjkgMTY5LjMyN0MxOTYuODcyIDE3Ny44MzUgMTgxLjExNCAxNzcuNjYgMTY2LjE0NCAxNzQuNjIyQzE2NS45NzggMTc0LjU4OSAxNjUuODEyIDE3NC41NTYgMTY1LjY0MSAxNzQuNTIyQzE2NC43NzcgMTc0LjM0NyAxNjMuOTI5IDE3NC4xNDggMTYzLjA4MSAxNzMuOTA5QzE2MC42MjYgMTczLjIzOCAxNTguNzk4IDE3My4yNzEgMTU2LjM0NyAxNzMuOTM4QzE1NS42MjEgMTc0LjEzNiAxNTQuODg5IDE3NC4zMTEgMTU0LjE1OCAxNzQuNDg4QzE1My43OTEgMTc0LjU3NyAxNTMuNDI0IDE3NC42NjggMTUzLjA1NyAxNzQuNzU5QzEzOS41NTcgMTc4LjEwNyAxMjMuODAyIDE3Ny4zMzggMTExLjY3NCAxNzAuMDk3QzEwOC41NzMgMTY4LjE4NCAxMDUuNjExIDE2Ni4wMjcgMTAyLjgxNyAxNjMuNjg5QzEwMC43MzIgMTYxLjk1NyA5OC41NTQyIDE2MC4zNTQgOTUuOTUzNCAxNTkuNDg3Qzk1Ljk1MzQgMTU5LjMzMiA5NS45NTM0IDE1OS4xNzggOTUuOTUzNCAxNTkuMDJaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMTE3LjczOCAtMC4wNTg4NTc3QzExNy45MTIgLTAuMDU5MDkyOSAxMTguMDg2IC0wLjA1OTMyOCAxMTguMjY1IC0wLjA1OTU3MDNDMTIyLjc3MiAtMC4wNTU0Njg0IDEyNy4wNjUgMC41NTc5ODcgMTMxLjQ0IDEuNjM0MDhDMTMxLjQ0IDEuNzExMTQgMTMxLjQ0IDEuNzg4MiAxMzEuNDQgMS44Njc1OUMxMzEuMjkxIDEuODcxIDEzMS4xNDIgMS44NzQ0IDEzMC45ODkgMS44Nzc5MUMxMTcuMDgzIDIuMjI5ODkgMTAzLjI0NyA2LjExMjQ5IDkyLjQ1MTQgMTUuMTc3NkM5Mi4yMjQ1IDE1LjM2MTUgOTEuOTk3NSAxNS41NDU1IDkxLjc2MzggMTUuNzM0OUM4OS45MTMzIDE3LjI1NjYgODguMjA1MSAxOC45MTM3IDg2LjUxMjcgMjAuNjA2N0M4Ni40MDI0IDIwLjcxNjggODYuMjkyMSAyMC44MjY5IDg2LjE3ODUgMjAuOTQwM0M4NS4wMDExIDIyLjExODIgODMuODUyNiAyMy4zMDg5IDgyLjc2NzggMjQuNTcyOEM4Mi4yNDY1IDI1LjE3NzUgODEuNzAxNyAyNS43NTggODEuMTU3NiAyNi4zNDIzQzgwLjM1MTIgMjcuMjEzOSA3OS41NzkyIDI4LjA5OTQgNzguODM3NiAyOS4wMjc2Qzc3LjcwMzIgMzAuNDM4MiA3Ni40NjUgMzEuNzQyMiA3NS4yMjQ0IDMzLjA1ODRDNzQuNjg5NiAzMy42MjY0IDc0LjE2NTggMzQuMjAwMyA3My42NTc2IDM0Ljc5MjRDNzEuNTg5NyAzNy4xODI0IDY5LjM4MDEgMzkuNDQzNCA2Ny4xNDk4IDQxLjY4MDlDNjYuOTU1NyA0MS44NzYyIDY2Ljc2MTUgNDIuMDcxNSA2Ni41NjE0IDQyLjI3MjdDNjUuNDIzNSA0My40MDggNjQuMjU2NyA0NC40ODk2IDYzLjAzNSA0NS41MzM4QzYyLjc4MjIgNDUuNzU1NSA2Mi41Mjk2IDQ1Ljk3NzQgNjIuMjc3MiA0Ni4xOTk3QzYwLjM0MDkgNDcuODg4OCA1OC4zMzY1IDQ5LjQ3MDggNTYuMjc5OSA1MS4wMTA1QzU1LjgyOTIgNTEuMzQ3OSA1NS4zODAyIDUxLjY4NzYgNTQuOTMxMyA1Mi4wMjc0QzQyLjQ0NjQgNjEuNDA1MiAyNy44NTI1IDY3LjE0NTIgMTMuMDY3IDcxLjc4NDlDMTIuNjI2MSA3MS45MjMyIDEyLjE4NTQgNzIuMDYyMyAxMS43NDUgNzIuMjAyQzExLjEyOSA3Mi4zOTY4IDEwLjUxMjIgNzIuNTg4MyA5Ljg5NDg0IDcyLjc3ODdDOS43MTAzOCA3Mi44Mzc0IDkuNTI1OTIgNzIuODk2MSA5LjMzNTg3IDcyLjk1NjZDOC40NTgxOSA3My4yMjI5IDcuODc5ODYgNzMuMzYzOCA3LjAwMzkxIDczLjA4NzlDNy4yMDg5NCA3Mi45ODU5IDcuNDEzOTcgNzIuODgzOSA3LjYyNTIyIDcyLjc3ODhDOS41ODI0NiA3MS44MDQ3IDExLjUzOTIgNzAuODI5NyAxMy40OTU0IDY5Ljg1MzZDMTQuNTAwNSA2OS4zNTIyIDE1LjUwNTggNjguODUxMSAxNi41MTE1IDY4LjM1MDhDMjMuMDI1MSA2NS4xMTUyIDIzLjAyNTEgNjUuMTE1MiAyOS40MTY0IDYxLjY0NkMyOS41Njk1IDYxLjU1OTIgMjkuNzIyNyA2MS40NzI1IDI5Ljg4MDUgNjEuMzgzMUMzMC43ODcxIDYwLjg2NzQgMzEuNjg2NiA2MC4zNDA3IDMyLjU4MjcgNTkuODA3MUMzMi44NDYgNTkuNjUwNSAzMy4xMDkzIDU5LjQ5MzggMzMuMzgwNiA1OS4zMzI1QzM1Ljg1MjggNTcuODUzNyAzOC4yNTc0IDU2LjI4NDYgNDAuNjIyNiA1NC42NDA3QzQwLjg5NjMgNTQuNDUwOCA0MC44OTYzIDU0LjQ1MDggNDEuMTc1NiA1NC4yNTdDNDMuODIyOCA1Mi40MDkyIDQ2LjMzMTMgNTAuNDIyMiA0OC43OTM4IDQ4LjMzNTlDNDguOTQwNyA0OC4yMTIxIDQ5LjA4NzYgNDguMDg4NCA0OS4yMzg5IDQ3Ljk2MDhDNTAuODk5NSA0Ni41NjAzIDUyLjUyNzcgNDUuMTI5OCA1NC4xMjAyIDQzLjY1MjNDNTQuNTgzMSA0My4yMjM3IDU1LjA0OCA0Mi43OTc5IDU1LjUxNSA0Mi4zNzM4QzU3LjE4MTYgNDAuODYwNCA1OC43OTQxIDM5LjMwMjMgNjAuMzg0IDM3LjcwODVDNjAuNjMyNSAzNy40NjAxIDYwLjg4MSAzNy4yMTE3IDYxLjEyOTYgMzYuOTYzNEM2MS42NDUgMzYuNDQ4MyA2Mi4xNTk5IDM1LjkzMjggNjIuNjc0NSAzNS40MTY5QzYzLjMyOTMgMzQuNzYwNyA2My45ODUyIDM0LjEwNTUgNjQuNjQxNCAzMy40NTA1QzY1LjE1MjcgMzIuOTM5OSA2NS42NjM2IDMyLjQyODcgNjYuMTc0MiAzMS45MTczQzY2LjQxNTggMzEuNjc1NiA2Ni42NTc0IDMxLjQzNCA2Ni44OTkzIDMxLjE5MjdDNjguMTA1MSAyOS45ODg4IDY5LjI5MzUgMjguNzc5OSA3MC4zOTcxIDI3LjQ4MDNDNzEuMDk1NiAyNi42NzY3IDcxLjg3MDIgMjUuOTQ2MSA3Mi42MzE2IDI1LjIwM0M3My4zIDI0LjU0NDIgNzMuOTM2MyAyMy44NzMgNzQuNTQ3NyAyMy4xNjA3Qzc1LjY5MzUgMjEuODM0NCA3Ni45NTU1IDIwLjYyNSA3OC4yMDM3IDE5LjM5NjNDNzkuMDYxOCAxOC41NDY0IDc5LjkwMjQgMTcuNjk2NSA4MC42ODg5IDE2Ljc3OTNDODEuNDg4MyAxNS44NDg2IDgyLjM1NjUgMTUuMDE1MyA4My4yNTg4IDE0LjE4NTJDODMuNDIxOSAxNC4wMzQxIDgzLjU4NSAxMy44ODMxIDgzLjc1MzEgMTMuNzI3NEM4NC4wODQzIDEzLjQyMDggODQuNDE1NyAxMy4xMTQ1IDg0Ljc0NzQgMTIuODA4NkM4NS4xNjU4IDEyLjQyMDIgODUuNTc5OCAxMi4wMjggODUuOTkxOSAxMS42MzNDOTQuOTA1MyAzLjEzNTYyIDEwNS41NTYgLTAuMDQ3MzEzNiAxMTcuNzM4IC0wLjA1ODg1NzdaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMTQyLjQxMiA5LjgwNzA5QzE0Mi41NDMgOS44OTY3MiAxNDIuNjczIDkuOTg2MzQgMTQyLjgwNyAxMC4wNzg3QzE0Ni40NjcgMTIuNjEyOCAxNDkuOTQ4IDE1LjM4ODIgMTUzLjM4NSAxOC4yMTM0QzE1My44MTMgMTguNTYzOCAxNTQuMjQxIDE4LjkxNCAxNTQuNjY5IDE5LjI2NDJDMTU1Ljg2MSAyMC4yMzkyIDE1NS44NjEgMjAuMjM5MiAxNTYuMzYxIDIwLjY1MDJDMTU4LjU4MyAyMi40NzUzIDE2MC44MzQgMjQuMjUzIDE2My4xMjkgMjUuOTg1N0MxNjMuNjc5IDI2LjQwMjEgMTY0LjIyNiAyNi44MjE0IDE2NC43NzQgMjcuMjQwOUMxNzMuMjQ0IDMzLjcwMDIgMTgyLjY4MSAzOS43MzE1IDE5Mi43NTEgNDMuMzI1MUMxOTIuOTQ0IDQzLjM5NDYgMTkzLjEzNiA0My40NjQgMTkzLjMzNSA0My41MzU1QzE5My41MDUgNDMuNTk1IDE5My42NzUgNDMuNjU0NCAxOTMuODUgNDMuNzE1N0MxOTQuMjQxIDQzLjg5OTQgMTk0LjI0MSA0My44OTk0IDE5NC40NzUgNDQuMzY2NUMxODAuMDkzIDQ1LjEyNSAxNjYuOTcyIDM3LjM5MjEgMTU2LjQ0MSAyOC40MDAzQzE1NS4zNTkgMjcuNDc3NyAxNTQuMjU1IDI2LjU4MzEgMTUzLjE1MiAyNS42ODU3QzE1Mi43NDggMjUuMzU1IDE1Mi4zNDQgMjUuMDI0MiAxNTEuOTQxIDI0LjY5MzNDMTUxLjcyOCAyNC41MTk5IDE1MS41MTYgMjQuMzQ2NSAxNTEuMjk3IDI0LjE2NzlDMTUwLjc3NiAyMy43NDE2IDE1MC4yNTcgMjMuMzEzNCAxNDkuNzM5IDIyLjg4MzZDMTQ3LjQ0NiAyMC45ODkxIDE0NS4wODYgMTkuMjEzOSAxNDIuNjQ2IDE3LjUxMjlDMTQyLjQ3MiAxNy4zOTE1IDE0Mi4yOTggMTcuMjcwMSAxNDIuMTE5IDE3LjE0NTFDMTMzLjQ2NSAxMS4xNTA0IDEyNC41MTcgNy45NDM4MyAxMTMuODU1IDkuNzc4ODJDMTEwLjQ0MiAxMC40MjcgMTA2Ljk2MSAxMS4xNDUyIDEwMy42NzUgMTIuMjc0QzEwMy4xMjMgMTIuMzg5OCAxMDIuNzg3IDEyLjMxODkgMTAyLjI1NyAxMi4xNDIyQzExNC4yMTcgMy42Njg1MSAxMzAuMDEgMS4yMDQ0OCAxNDIuNDEyIDkuODA3MDlaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNOTcuOTA5IDE2NC4wNjJDOTguNjMyMiAxNjQuNjg5IDk5LjMzMTcgMTY1LjM0MSAxMDAuMDMxIDE2NS45OTRDMTA1LjMyMyAxNzAuOTA1IDExMS41NjEgMTc0LjAzNyAxMTguMzY2IDE3Ni4yOTlDMTE4LjU5NyAxNzYuMzc2IDExOC44MjggMTc2LjQ1MyAxMTkuMDY2IDE3Ni41MzNDMTE5LjA2NiAxNzYuNjg3IDExOS4wNjYgMTc2Ljg0MSAxMTkuMDY2IDE3N0MxMTAuMzcxIDE3Ny4yMjQgMTAyLjM3NCAxNzUuNTUxIDk1LjExNDcgMTcwLjY2NEM5NC4zNzYzIDE3MC4xNjcgOTMuNjMzMyAxNjkuNjc3IDkyLjg5MDkgMTY5LjE4NkM5Mi43NDggMTY5LjA5MiA5Mi42MDUgMTY4Ljk5NyA5Mi40NTc3IDE2OC44OTlDOTAuOTI3OCAxNjcuODg3IDg5LjM3NTYgMTY2LjkzMyA4Ny43ODIxIDE2Ni4wMjVDODcuNjA4MyAxNjUuOTI0IDg3LjQzNDUgMTY1LjgyMyA4Ny4yNTU0IDE2NS43MTlDODUuMTk4NSAxNjQuNTI4IDgzLjEzNzIgMTYzLjM5OCA4MC45MjQxIDE2Mi41MjJDODAuNzY5MiAxNjIuNDYgODAuNjE0MyAxNjIuMzk4IDgwLjQ1NDYgMTYyLjMzNEM3OS45NDQ1IDE2Mi4xNDIgNzkuNDMyNSAxNjEuOTc4IDc4LjkxMDUgMTYxLjgyMkM3OC42OTY0IDE2MS43NTcgNzguNDgyMyAxNjEuNjkxIDc4LjI2MTggMTYxLjYyNEM3NS40ODg1IDE2MC45MDUgNzIuNjc4IDE2MS4wNDQgNjkuODM0NiAxNjEuMDc3QzY5LjMwOTYgMTYxLjA4MSA2OC43ODQ3IDE2MS4wODQgNjguMjU5NyAxNjEuMDg3QzY2Ljk4NSAxNjEuMDk1IDY1LjcxMDQgMTYxLjEwNiA2NC40MzU4IDE2MS4xMjFDNjUuMDEwNSAxNjAuNTQ2IDY1LjQzNDkgMTYwLjQ1OCA2Ni4yMTQxIDE2MC4yMzNDNjYuNDgzOCAxNjAuMTU1IDY2Ljc1MzUgMTYwLjA3NiA2Ny4wMzE0IDE1OS45OTZDNjcuMzIwOCAxNTkuOTE1IDY3LjYxMDMgMTU5LjgzMyA2Ny45MDg2IDE1OS43NDlDNjguMjAzMSAxNTkuNjY2IDY4LjQ5NzcgMTU5LjU4MiA2OC44MDEzIDE1OS40OTdDNzkuMjE3MiAxNTYuNiA4OS4zNDMyIDE1Ni44MjkgOTcuOTA5IDE2NC4wNjJaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMjU3Ljk3NyAxNjAuODg4QzI1Ny45NzcgMTYwLjk2NSAyNTcuOTc3IDE2MS4wNDIgMjU3Ljk3NyAxNjEuMTIyQzI1Ny44NDcgMTYxLjEyIDI1Ny43MTYgMTYxLjExOSAyNTcuNTgyIDE2MS4xMTdDMjU2LjIxMSAxNjEuMTAxIDI1NC44NCAxNjEuMDkxIDI1My40NjggMTYxLjA4M0MyNTIuOTU4IDE2MS4wOCAyNTIuNDQ4IDE2MS4wNzUgMjUxLjkzOSAxNjEuMDY5QzI0OS4xMTcgMTYxLjAzNiAyNDYuNDYzIDE2MS4wMTEgMjQzLjczNSAxNjEuODIyQzI0My41NjcgMTYxLjg3IDI0My4zOTggMTYxLjkxNyAyNDMuMjI0IDE2MS45NjZDMjM4LjU0OSAxNjMuMzg2IDIzNC4yNDMgMTY2LjE2MyAyMzAuMTk1IDE2OC44MjhDMjIxLjc1MSAxNzQuMzgxIDIxMy45NTkgMTc3LjQ4NSAyMDMuNTggMTc3QzIwMy41OCAxNzYuODQ2IDIwMy41OCAxNzYuNjkyIDIwMy41OCAxNzYuNTMzQzIwMy44NjggMTc2LjQzNyAyMDQuMTU2IDE3Ni4zNDEgMjA0LjQ1MyAxNzYuMjQyQzIxMC4wNTUgMTc0LjM0NCAyMTUuMzYxIDE3MS45NjIgMjE5LjkyMiAxNjguMTI3QzIyMC4wNTMgMTY4LjAxNyAyMjAuMTg0IDE2Ny45MDcgMjIwLjMxOCAxNjcuNzk0QzIyMS41NDMgMTY2Ljc2IDIyMi43NTQgMTY1LjcxIDIyMy45NTcgMTY0LjY1QzIzMy44NyAxNTUuOTg2IDI0Ni4xOTMgMTU2LjM2NSAyNTcuOTc3IDE2MC44ODhaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMjUxLjQ0IDU4LjYxMDVDMjUzLjU2OSA2MC42ODE2IDI1NC43MDUgNjMuNDk3OSAyNTQuNzY3IDY2LjQ2MjNDMjU0LjcyOSA2OS41NTQyIDI1My41ODcgNzEuOTgxNyAyNTEuNTI4IDc0LjIxMzdDMjUwLjg5IDc0Ljc5ODEgMjUwLjI5NiA3NS4wODMzIDI0OS41MDYgNzUuNDA3N0MyNDguODUgNzUuODE1MiAyNDguNjQ2IDc2LjQyMyAyNDguMzc4IDc3LjEyNjFDMjQ4LjE3MSA3Ny41MjQ4IDI0OC4xNzEgNzcuNTI0OCAyNDcuNDcxIDc3Ljc1ODNDMjQ3LjUwOSA3Ny40NjQ1IDI0Ny41NDggNzcuMTcwNyAyNDcuNTg4IDc2Ljg2OEMyNDcuNjI4IDc2LjQ2NDQgMjQ3LjY2NyA3Ni4wNjA2IDI0Ny43MDQgNzUuNjU2N0MyNDcuNzM2IDc1LjM2OTUgMjQ3LjczNiA3NS4zNjk1IDI0Ny43NjkgNzUuMDc2NkMyNDguMTUgNjguOTQ2NyAyNDIuMjk5IDYxLjI2NjUgMjM4LjU5OSA1Ni43NDI0QzIzOC40NDUgNTYuNTg4MyAyMzguMjkxIDU2LjQzNDIgMjM4LjEzMiA1Ni4yNzU0QzI0Mi43MzkgNTUuNTM0MSAyNDcuNjM1IDU1LjQ3OTIgMjUxLjQ0IDU4LjYxMDVaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNODEuMDExNyA0OC4zMzU5QzgxLjgyNTUgNDguNjgwOCA4Mi4zMDg5IDQ5LjEzNzcgODIuOTA4NiA0OS43ODA4Qzg3LjA4NjQgNTQuMDI3MiA5My44NTc0IDU2LjcxNDggOTkuNzc4MSA1Ni43OTk4QzEwMi40NDYgNTYuODA3MSAxMDQuOTk1IDU2LjU1NjIgMTA3LjYyOCA1Ni4xNDMxQzExMy42MTkgNTUuMjE1OSAxMTkuODcyIDU0LjU4MyAxMjUuODM3IDU2LjA0MTdDMTI2LjAwMyA1Ni4wODE4IDEyNi4xNyA1Ni4xMjE5IDEyNi4zNDIgNTYuMTYzMkMxMjguODkyIDU2LjgwMjUgMTMxLjA0MiA1Ny43OTY3IDEzMi44NDEgNTkuNzc3OUMxMzIuODQxIDU5LjkzMiAxMzIuODQxIDYwLjA4NjEgMTMyLjg0MSA2MC4yNDQ5QzEzMi43MTUgNjAuMjE3OCAxMzIuNTkgNjAuMTkwOCAxMzIuNDYxIDYwLjE2MjlDMTI0Ljg5IDU4LjU1NDIgMTE3LjU4MSA1OS4yNTcyIDEwOS45NDEgNjAuMTI2MkMxMDAuNzAzIDYxLjE2OTEgOTQuMjEyNCA2MC43NDYyIDg2LjY0MTMgNTQuODEzMUM4NC4zMjc4IDUyLjk1MzcgODIuNjA1NCA1MS4wNjM1IDgxLjAxMTcgNDguNTY5NEM4MS4wMTE3IDQ4LjQ5MjQgODEuMDExNyA0OC40MTUzIDgxLjAxMTcgNDguMzM1OVoiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0yMzguNjI4IDU3LjA4OUMyMzkuMjQgNTcuOTA5NiAyMzkuNzA3IDU4Ljc4MTIgMjQwLjE3NSA1OS42OTA0QzI0MC4yNzEgNTkuODcxNiAyNDAuMzY3IDYwLjA1MjggMjQwLjQ2NiA2MC4yMzk1QzI0MS4xNjcgNjEuNTgxOCAyNDEuMTY3IDYxLjU4MTggMjQxLjE2NyA2Mi4xMTMxQzI0MC45OTQgNjIuMDc0NSAyNDAuODIxIDYyLjAzNiAyNDAuNjQyIDYxLjk5NjNDMjM4LjY1NyA2MS43MzE1IDIzNi45MzEgNjEuNjM4OCAyMzUuMTQzIDYyLjY1NEMyMzMuODIgNjMuNjY4OSAyMzMuMDM5IDY1LjE1NDYgMjMyLjc2MyA2Ni43ODMyQzIzMi41NjMgNjkuMzM3MyAyMzIuOTYyIDcxLjQ3NTggMjM0LjQ3NyA3My41NzQyQzIzNS4yMjcgNzQuNDQyNSAyMzUuOTE4IDc0Ljg2NTkgMjM3LjA1NSA3NS4wNDI3QzIzOC4zMzYgNzUuMTA3NSAyMzkuMjE3IDc0Ljg3ODQgMjQwLjMwNiA3NC4yMDM1QzI0MC43IDc0LjAyMiAyNDAuNyA3NC4wMjIgMjQxLjQwMSA3NC4yNTU1QzIzOS45MjUgNzYuMDY5OCAyMzcuODQgNzcuMTk5IDIzNS41MiA3Ny41MzkzQzIzMy43MzMgNzcuNjIwNiAyMzIuMDM1IDc3LjAyNDggMjMwLjY2MiA3NS44OTAxQzIyNy45NCA3My4yOTc2IDIyNi44ODQgNjkuODM5OCAyMjYuNjM0IDY2LjE1NTdDMjI2LjY3NSA2My41Mjc1IDIyNy42ODQgNjAuOTgwMSAyMjkuNDUyIDU5LjA1MTlDMjMxLjM4NyA1Ny4zNzM1IDIzNi4yMzggNTUuNDE2NiAyMzguNjI4IDU3LjA4OVoiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0yMzUuMzE3IDUwLjM4NDRDMjM2LjQ3OSA1MS4xOTM2IDIzNy41MzcgNTEuOTMxMSAyMzguMTMyIDUzLjI0MDRDMjM4LjA3NCA1My43OTQ5IDIzOC4wNzQgNTMuNzk0OSAyMzcuODk5IDU0LjE3NDRDMjM3LjYzOSA1My44OTk5IDIzNy42MzkgNTMuODk5OSAyMzcuMzc0IDUzLjYxOThDMjM2LjEwNyA1Mi40MTA5IDIzNS4wNjkgNTIuNDM4NSAyMzMuMzU2IDUyLjQ2NjlDMjMyLjIxNCA1Mi41Njc3IDIzMS40IDUyLjg4MzYgMjMwLjQyOCA1My40NzM5QzIzMC4yNTQgNTMuNTc4MyAyMzAuMDc5IDUzLjY4MjggMjI5Ljg5OSA1My43OTA0QzIyNi45NjggNTUuNjUwNCAyMjUuMDI2IDU4LjA5MTUgMjIzLjE4MSA2MS4wMDE4QzIyMi41MTMgNjEuOTQ0IDIyMS43NTEgNjIuOTE2IDIyMC42MjMgNjMuMjgxM0MyMTguOTMyIDYzLjU2MzIgMjE3LjU5OSA2Mi43NTM4IDIxNi4xODcgNjEuODgwMkMyMTUuMDIyIDYwLjk5NSAyMTQuMDE3IDU5Ljk0NzggMjEyLjk5NCA1OC45MDU3QzIxMi44NDIgNTguNzUxNCAyMTIuNjkgNTguNTk3MSAyMTIuNTMzIDU4LjQzODJDMjEyLjIzNCA1OC4xMzMzIDIxMS45MzYgNTcuODI2NSAyMTEuNjQxIDU3LjUxNzVDMjEwLjAyNyA1NS44NjIgMjA4LjUzOSA1NC45OTY0IDIwNi4yNjUgNTQuNTY4NEMyMDYuMDczIDU0LjUyOTIgMjA1Ljg4MSA1NC40ODk5IDIwNS42ODMgNTQuNDQ5NEMyMDUuMjE2IDU0LjM1NDQgMjA0Ljc0OCA1NC4yNjM5IDIwNC4yOCA1NC4xNzQ0QzIwNC4yOCA1NC4wMjAzIDIwNC4yOCA1My44NjYyIDIwNC4yOCA1My43MDc0QzIwNy41NjIgNTMuNjAwOSAyMTAuMzEzIDU0LjE3MDggMjEzLjM5NiA1NS4yMzA3QzIxNS43OTggNTYuMDQxNiAyMTcuODgyIDU2LjMzMDQgMjIwLjI3NiA1NS4zMzAxQzIyMS44NTQgNTQuNTI5MSAyMjMuMjI2IDUzLjQ3MDggMjI0LjYyNyA1Mi40MDA5QzIyNy45MTkgNDkuODkyMiAyMzEuMzc2IDQ4LjAxMzEgMjM1LjMxNyA1MC4zODQ0WiIgZmlsbD0id2hpdGUiLz4KPHBhdGggZD0iTTkxLjIxMTEgNjEuMzU0OUM5NS41MTUgNjQuMTQyMiAxMDEuMDk2IDYzLjcyMjIgMTA1Ljk5MiA2My4yODEzQzEwNS45MTUgNjMuNDM1NCAxMDUuODM4IDYzLjU4OTYgMTA1Ljc1OSA2My43NDgzQzEwNS4xOSA2My45MjA0IDEwNC42MzUgNjQuMDY0IDEwNC4wNTcgNjQuMTk0NEMxMDMuODg1IDY0LjIzNDYgMTAzLjcxMyA2NC4yNzQ5IDEwMy41MzYgNjQuMzE2NEMxMDMuMTcxIDY0LjQwMTQgMTAyLjgwNSA2NC40ODU2IDEwMi40NCA2NC41Njg5QzEwMS44ODQgNjQuNjk1NCAxMDEuMzI5IDY0LjgyNDggMTAwLjc3NSA2NC45NTQ3QzEwMC40MiA2NS4wMzcxIDEwMC4wNjQgNjUuMTE5MyA5OS43MDg4IDY1LjIwMTRDOTkuNTQ0MyA2NS4yMzk2IDk5LjM3OTkgNjUuMjc3OCA5OS4yMTA0IDY1LjMxNzFDOTQuMDM5MyA2Ni40OTA5IDkwLjU4MDYgNjUuNzU4NCA4Ni4xMTIzIDYzLjAwOTJDODQuMTA5MyA2MS43OTg4IDgyLjM5ODcgNjEuNDQ4NCA4MC4wNzc4IDYxLjg4MDNDNzcuMjYxIDYyLjYxMzUgNzUuMDEyMSA2NC4xNzg0IDczLjA3MzkgNjYuMzE2OUM3Mi44NDA1IDY1LjYxNjQgNzIuODQwNSA2NS42MTY0IDczLjE2ODggNjQuODU1N0M3My4zMjg2IDY0LjU1MyA3My40OTE3IDY0LjI1MjEgNzMuNjU3NiA2My45NTI3QzczLjc0MzMgNjMuNzk1NyA3My44MjkxIDYzLjYzODggNzMuOTE3NCA2My40NzdDNzUuMTM5MSA2MS4yODg0IDc2Ljc0MDYgNTguODM4NSA3OS4yNDg4IDU4LjAyMDFDODMuNzY4OSA1Ny4xODkzIDg3LjUzNzIgNTguODk4MSA5MS4yMTExIDYxLjM1NDlaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMjQxLjY5MyA2Mi45MTY2QzI0My4xMDYgNjQuMjM0MiAyNDMuNzUxIDY2LjA3NzkgMjQzLjgyMyA2Ny45ODA4QzI0My43OTggNjkuNzA2IDI0My4yMzQgNzAuOTY5MyAyNDIuMDY0IDcyLjIzMjNDMjQwLjU2IDczLjYyNTcgMjM5LjM5OSA3NC4xNTI5IDIzNy4zMzggNzQuMTExM0MyMzYuNzMyIDc0LjAyMjggMjM2LjczMiA3NC4wMjI4IDIzNi4wMTcgNzMuNTI2NkMyMzQuNzk2IDcxLjcxNTQgMjM0LjcxMyA2OS40MDkzIDIzNC45NzMgNjcuMjk0OUMyMzUuMzMyIDY1LjQ1NTEgMjM1LjcwMSA2NC4yNzEgMjM3LjA2NyA2Mi45NzQ5QzIzOC40OTUgNjIuMDM0NyAyNDAuMTggNjIuMjQ3NCAyNDEuNjkzIDYyLjkxNjZaTTIzNi45NjUgNjUuMzgzQzIzNi44ODggNjUuNjkxMiAyMzYuODExIDY1Ljk5OTUgMjM2LjczMiA2Ni4zMTdDMjM2Ljg4NiA2Ni4wMDg4IDIzNy4wNCA2NS43MDA2IDIzNy4xOTkgNjUuMzgzQzIzNy4xMjEgNjUuMzgzIDIzNy4wNDQgNjUuMzgzIDIzNi45NjUgNjUuMzgzWk0yMzYuNDk4IDY2LjU1MDZDMjM2LjczMiA2Ny4wMTc2IDIzNi43MzIgNjcuMDE3NiAyMzYuNzMyIDY3LjAxNzZMMjM2LjQ5OCA2Ni41NTA2Wk0yMzguMTMyIDY4LjY1MjFDMjM4LjEzMiA2OS4xMTQ1IDIzOC4xMzIgNjkuNTc2OCAyMzguMTMyIDcwLjA1MzJDMjM4LjIwOSA3MC4wNTMyIDIzOC4yODYgNzAuMDUzMiAyMzguMzY2IDcwLjA1MzJDMjM4LjM2NiA2OS41OTA4IDIzOC4zNjYgNjkuMTI4NSAyMzguMzY2IDY4LjY1MjFDMjM4LjI4OSA2OC42NTIxIDIzOC4yMTIgNjguNjUyMSAyMzguMTMyIDY4LjY1MjFaTTI0Mi4xMDEgNjguNjUyMUMyNDEuMzQzIDY5LjQ2NjYgMjQxLjM0MyA2OS40NjY2IDI0MS4xNjcgNzAuNTIwMkMyNDEuODgzIDcwLjM2MTQgMjQxLjg4MyA3MC4zNjE0IDI0Mi4xNiA2OS44NDg5QzI0Mi40MDMgNjkuMzE5OCAyNDIuNDAzIDY5LjMxOTggMjQyLjEwMSA2OC42NTIxWiIgZmlsbD0id2hpdGUiLz4KPHBhdGggZD0iTTE4NS4zNyA1OS4wNzhDMTg1LjM3IDU5LjIzMjIgMTg1LjM3IDU5LjM4NjMgMTg1LjM3IDU5LjU0NTFDMTg1LjIxOCA1OS41NzMxIDE4NS4wNjcgNTkuNjAxMSAxODQuOTExIDU5LjYzQzE4MS44OTcgNjAuMTk3NCAxNzkuMDQxIDYwLjc4MjkgMTc2LjI2NSA2Mi4xMTM3QzE3Ni4wMzMgNjIuMjI0MSAxNzUuODAyIDYyLjMzNDYgMTc1LjU2NCA2Mi40NDg0QzE3MC4yNTQgNjUuMTcwNiAxNjUuODMzIDcwLjYyOTYgMTYzLjgzNCA3Ni4yNDAxQzE2My43NzUgNzYuNDMzIDE2My43MTcgNzYuNjI2IDE2My42NTggNzYuODI0OEMxNjMuNTggNzYuODI0OCAxNjMuNTAzIDc2LjgyNDggMTYzLjQyNCA3Ni44MjQ4QzE2My41NDggNzUuMDQxNSAxNjMuODc2IDczLjM0OTMgMTY0LjMgNzEuNjE0NkMxNjQuMzYyIDcxLjM1NzIgMTY0LjQyNSA3MS4wOTk5IDE2NC40ODkgNzAuODM0N0MxNjUuNTYzIDY2LjUyODYgMTY3LjA2MiA2Mi43MjEzIDE3MC45NTkgNjAuMjg0QzE3NS4zNzkgNTcuNjgzNSAxODAuNTA4IDU3Ljg3NjcgMTg1LjM3IDU5LjA3OFoiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0xNTIuOTE4IDYxLjE3OThDMTUzLjA3MSA2MS4yODczIDE1My4yMjQgNjEuMzk0OCAxNTMuMzgxIDYxLjUwNTVDMTU3LjEwMiA2NC4zNTYzIDE1OC4xNzcgNzAuMTU2NSAxNTguOTg4IDc0LjQ4OTlDMTU5LjA4OSA3NS4yNjcxIDE1OS4xNjcgNzYuMDQzMiAxNTkuMjIyIDc2LjgyNUMxNTguNzE0IDc2LjMxNzEgMTU4LjYgNzYuMDAzNyAxNTguMzYxIDc1LjMzNjNDMTU2Ljk4OCA3MS44MjIgMTU0LjU4OCA2OC43NzYzIDE1MS45ODUgNjYuMDgzNUMxNTEuODEzIDY1LjkwNTkgMTUxLjY0MSA2NS43MjgzIDE1MS40NjUgNjUuNTQ1NEMxNDcuNTM5IDYxLjc0OTkgMTQyLjQ3NCA2MC41MzM2IDEzNy4yNzYgNTkuNTQ1M0MxMzcuMjc2IDU5LjM5MTIgMTM3LjI3NiA1OS4yMzcgMTM3LjI3NiA1OS4wNzgyQzE0Mi43MTYgNTcuNzM0IDE0OC4yODcgNTcuNzE1NiAxNTIuOTE4IDYxLjE3OThaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMjgxLjY4OCA5MS4yMjk1QzI4Mi4yNTcgOTEuMzAyNSAyODIuMjU3IDkxLjMwMjUgMjgyLjcyNCA5MS43Njk1QzI4Mi44MTggOTIuMDA0NiAyODIuOTEyIDkyLjIzOTcgMjgzLjAwOCA5Mi40ODE5QzI4My40NzkgOTMuNjIzMyAyODQuMjA5IDk0LjU2MzkgMjg0Ljk0MiA5NS41NDk0QzI4NS4wNzcgOTUuNzM0NyAyODUuMjEzIDk1LjkyIDI4NS4zNTMgOTYuMTEwOEMyODUuNzIgOTYuNjExIDI4Ni4wODkgOTcuMTA5NyAyODYuNDU5IDk3LjYwNzJDMjg2LjYzOSA5Ny44NjExIDI4Ni42MzkgOTcuODYxMSAyODYuODIzIDk4LjEyMDFDMjg3LjEzNCA5OC41NzU1IDI4Ny4xMzQgOTguNTc1NSAyODcuNjU2IDk4Ljc2MDJDMjg4LjA5MyA5OS4wMDgzIDI4OC4wOTMgOTkuMDA4MyAyODguMzI3IDk5LjU2MjlDMjg4LjMyNyAxMDAuMTc2IDI4OC4zMjcgMTAwLjE3NiAyODcuOTA0IDEwMC43MTZDMjg3LjM5MyAxMDEuMTEgMjg3LjM5MyAxMDEuMTEgMjg2LjkyNiAxMDEuMTFDMjg2Ljg3MyAxMDEuMjcxIDI4Ni44MTkgMTAxLjQzMyAyODYuNzY0IDEwMS42QzI4Ni4zOTQgMTAyLjQyMyAyODUuODgxIDEwMy4wODIgMjg1LjMyMSAxMDMuNzgxQzI4NC4yMjcgMTA1LjE1OSAyODMuMjY2IDEwNi41MjcgMjgyLjQ5IDEwOC4xMTVDMjgyLjI1NyAxMDguMzQ5IDI4Mi4yNTcgMTA4LjM0OSAyODEuNzE3IDEwOC40MDdDMjgxLjA5IDEwOC4zNDkgMjgxLjA5IDEwOC4zNDkgMjgwLjY2NCAxMDguMDI0QzI3OS42ODUgMTA3LjMwMSAyNzguNDYgMTA3LjA0NyAyNzcuMzEgMTA2LjY4NUMyNzcuMDU0IDEwNi42MDEgMjc2Ljc5NyAxMDYuNTE3IDI3Ni41MzMgMTA2LjQzQzI3NS4zODggMTA2LjA2NiAyNzQuMzExIDEwNS43NDcgMjczLjExMSAxMDUuNjUxQzI3Mi44MTYgMTA1LjYxNiAyNzIuNTIyIDEwNS41ODIgMjcyLjIxOCAxMDUuNTQ3QzI3MS43NTEgMTA0Ljg0NiAyNzEuNzUxIDEwNC44NDYgMjcxLjgzNyAxMDQuMzI1QzI3MS44ODUgMTA0LjExMiAyNzEuOTM0IDEwMy44OTggMjcxLjk4NCAxMDMuNjc4QzI3Mi4wMDYgMTAzLjExIDI3Mi4wMTUgMTAyLjU0IDI3Mi4wMTUgMTAxLjk3MUMyNzIuMDE2IDEwMS44MDkgMjcyLjAxNiAxMDEuNjQ4IDI3Mi4wMTYgMTAxLjQ4MkMyNzIuMDE2IDEwMS4xNDIgMjcyLjAxNiAxMDAuODAyIDI3Mi4wMTUgMTAwLjQ2MkMyNzIuMDE0IDk5Ljk0NCAyNzIuMDE1IDk5LjQyNiAyNzIuMDE2IDk4LjkwNzlDMjcyLjAxNiA5OC41NzY1IDI3Mi4wMTYgOTguMjQ1MSAyNzIuMDE1IDk3LjkxMzdDMjcyLjAxNSA5Ny42MTQyIDI3Mi4wMTUgOTcuMzE0NyAyNzIuMDE1IDk3LjAwNjFDMjcyLjAwNyA5Ni4yMjUzIDI3Mi4wMDcgOTYuMjI1MyAyNzEuODUxIDk1LjU0OTRDMjcxLjc1MSA5NS4wMzg2IDI3MS43NTEgOTUuMDM4NiAyNzEuOTg0IDk0LjQ5ODZDMjcyLjQ1MSA5NC4xMDQ2IDI3Mi40NTEgOTQuMTA0NiAyNzMuMjAzIDk0LjEwNzFDMjc0LjEwOCA5NC4xMDQ1IDI3NC43NDUgOTMuOTU0MSAyNzUuNiA5My42Njk1QzI3NS44NzUgOTMuNTc3OCAyNzYuMTUxIDkzLjQ4NjIgMjc2LjQzNiA5My4zOTE3QzI3Ni43MiA5My4yOTQ3IDI3Ny4wMDMgOTMuMTk3NiAyNzcuMjk2IDkzLjA5NzZDMjc3LjU4MyA5My4wMDMyIDI3Ny44NzEgOTIuOTA4OCAyNzguMTY3IDkyLjgxMTZDMjc5LjMxNCA5Mi40MjUgMjgwLjYyIDkxLjM1OTggMjgxLjY4OCA5MS4yMjk1Wk0yNzcuMTc5IDk0LjUxMzJDMjc2LjkxNCA5NC41OTQ1IDI3Ni42NDkgOTQuNjc1OCAyNzYuMzc2IDk0Ljc1OTVDMjc1Ljk5NSA5NC44ODE0IDI3NS45OTUgOTQuODgxNCAyNzUuNjA3IDk1LjAwNThDMjc1LjM3NiA5NS4wNzkxIDI3NS4xNDYgOTUuMTUyNSAyNzQuOTA4IDk1LjIyODFDMjc0LjIxOSA5NS41NTI4IDI3My45NjcgOTUuNzYyMSAyNzMuNjE5IDk2LjQzOTdDMjczLjUxNSA5Ny4xOTYzIDI3My41MTUgOTcuMTk2MyAyNzMuNTM0IDk4LjAzODdDMjczLjUzNCA5OC4xOTEyIDI3My41MzQgOTguMzQzNyAyNzMuNTM0IDk4LjUwMDhDMjczLjUzNCA5OC44MjIxIDI3My41MzYgOTkuMTQzNCAyNzMuNTQgOTkuNDY0NkMyNzMuNTQ2IDk5Ljk1NjEgMjczLjU0NSAxMDAuNDQ3IDI3My41NDMgMTAwLjkzOUMyNzMuNDc4IDEwMi42MjcgMjczLjQ3OCAxMDIuNjI3IDI3NC4wODYgMTA0LjE0NUMyNzQuOTc4IDEwNC41NDEgMjc1LjkwNyAxMDQuODI1IDI3Ni44MzcgMTA1LjEyMkMyNzcuMjkyIDEwNS4yNjggMjc3Ljc0NSAxMDUuNDIxIDI3OC4xOTkgMTA1LjU3NUMyNzguNDg3IDEwNS42NjggMjc4Ljc3NSAxMDUuNzYyIDI3OS4wNzIgMTA1Ljg1OEMyNzkuMzM2IDEwNS45NDQgMjc5LjU5OSAxMDYuMDMgMjc5Ljg3MSAxMDYuMTE4QzI4MC43NjQgMTA2LjI3MSAyODEuMjEyIDEwNi4xNzMgMjgyLjAyMyAxMDUuNzhDMjgyLjQ2MiAxMDUuMzc0IDI4Mi40NjIgMTA1LjM3NCAyODIuNzkxIDEwNC44NjRDMjgyLjkxOSAxMDQuNjgyIDI4My4wNDggMTA0LjUwMSAyODMuMTggMTA0LjMxM0MyODMuMzA5IDEwNC4xMjMgMjgzLjQzNyAxMDMuOTMzIDI4My41NyAxMDMuNzM3QzI4My43MDEgMTAzLjU1IDI4My44MzEgMTAzLjM2NCAyODMuOTY2IDEwMy4xNzFDMjg0LjIyIDEwMi44MDcgMjg0LjQ3IDEwMi40NDEgMjg0LjcxNyAxMDIuMDczQzI4NS4wNTggMTAxLjU3NyAyODUuMDU4IDEwMS41NzcgMjg1LjM4NCAxMDEuMTg3QzI4NS43MDggMTAwLjgxMyAyODUuNzA4IDEwMC44MTMgMjg1Ljk5MiAxMDAuMTc2QzI4NS42MjIgOTguNzIwOSAyODQuNjQ2IDk3LjU3MTQgMjgzLjc2IDk2LjM4MTNDMjgzLjQ4NyA5Ni4wMTA0IDI4My4yMTQgOTUuNjM5NSAyODIuOTQyIDk1LjI2ODVDMjgyLjgyMSA5NS4xMDY1IDI4Mi43MDEgOTQuOTQ0NCAyODIuNTc3IDk0Ljc3NzVDMjgyLjMwNSA5NC40MDQ0IDI4Mi4wNDYgOTQuMDIxOCAyODEuNzkgOTMuNjM3NkMyODAuMTg2IDkzLjM5ODMgMjc4LjY4OSA5NC4wMjMyIDI3Ny4xNzkgOTQuNTEzMloiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0yMDguNTMgNTcuNjQ5MUMyMTAuMzc1IDU5LjA0NTkgMjEyLjI3NCA2MC42ODk5IDIxMy42MTkgNjIuNTgwMkMyMTMuNjE5IDYyLjczNDMgMjEzLjYxOSA2Mi44ODg0IDIxMy42MTkgNjMuMDQ3MkMyMTMuMzQ0IDYyLjk1NTcgMjEzLjA3IDYyLjg2NDIgMjEyLjc4NyA2Mi43Njk5QzIxMi41OTMgNjIuNzA2MSAyMTIuNCA2Mi42NDIzIDIxMi4yMDEgNjIuNTc2NUMyMTEuNzE3IDYyLjQxMzcgMjExLjIzNSA2Mi4yNDUzIDIxMC43NTQgNjIuMDczQzIwNC4xMTcgNTkuNzQyNiAxOTUuODMgNTguNDg3OCAxODguODcyIDU5Ljc3ODFDMTg5LjgwMyA1OC45NjYyIDE5MC43NTMgNTguNDQwNSAxOTEuODYzIDU3LjkyNDZDMTkyLjAzNSA1Ny44NDM5IDE5Mi4yMDggNTcuNzYzMiAxOTIuMzg1IDU3LjY4MDFDMTk3LjYwNSA1NS4zMDE4IDIwMy41MTYgNTQuMjcyIDIwOC41MyA1Ny42NDkxWiIgZmlsbD0id2hpdGUiLz4KPHBhdGggZD0iTTExOS4wNjYgNDIuNDExMUMxMjEuMjYzIDQ0LjA3NjYgMTIyLjA3MSA0Ni43NzY4IDEyMy4wNzUgNDkuMjQxM0MxMjQuMTggNTEuNzI0OSAxMjYuMzk0IDUyLjc4MTkgMTI4Ljc0IDUzLjk0MDdDMTMxLjA2NiA1NS4wOTM3IDEzMy4zNzkgNTYuMjQxNCAxMzQuOTQyIDU4LjM3NzNDMTM0Ljg2NCA1OC41MzE1IDEzNC43ODcgNTguNjg1NiAxMzQuNzA4IDU4Ljg0NDRDMTM0LjU0MSA1OC43MDg5IDEzNC4zNzQgNTguNTczNCAxMzQuMjAyIDU4LjQzMzlDMTMzLjk2OSA1OC4yNTE1IDEzMy43MzcgNTguMDY5MSAxMzMuNDk3IDU3Ljg4MTFDMTMzLjI3MiA1Ny43MDIzIDEzMy4wNDcgNTcuNTIzNSAxMzIuODE2IDU3LjMzOTNDMTMwLjQ0MyA1NS42NzA1IDEyNy41NzggNTQuODcwNyAxMjQuODM0IDU0LjAzM0MxMjIuMTAyIDUzLjE5MzggMTIwLjExNyA1Mi4yNDM1IDExOC41OTkgNDkuNzM3NUMxMTguMDMxIDQ4LjYyMjggMTE3LjUzMyA0Ny40Nzc2IDExNy4wNCA0Ni4zMjg0QzExNi4xOTEgNDQuNDUzOSAxMTUuMTg2IDQzLjA3NTEgMTEzLjIxNSA0Mi4zMTcyQzExMi45MSA0Mi4yMjIxIDExMi42MDMgNDIuMTMxNyAxMTIuMjk2IDQyLjA0NjNDMTEyLjEzNyA0MS45OTggMTExLjk3OCA0MS45NDk3IDExMS44MTUgNDEuODk5OUMxMTEuNDMyIDQxLjc4MzggMTExLjA0NyA0MS42NzM2IDExMC42NjEgNDEuNTY0N0MxMTAuNjYxIDQxLjQ4NzYgMTEwLjY2MSA0MS40MTA2IDExMC42NjEgNDEuMzMxMkMxMTMuMzgyIDQwLjcyMSAxMTYuNjQ3IDQwLjk0NzQgMTE5LjA2NiA0Mi40MTExWiIgZmlsbD0id2hpdGUiLz4KPHBhdGggZD0iTTIxMS45ODUgNDEuMzMwOUMyMTEuMjY5IDQyLjA0NjUgMjEwLjI5NiA0Mi4yMDA4IDIwOS4zNCA0Mi40NzA3QzIwNy42NCA0Mi45OTM3IDIwNi44MDEgNDQuMDQzNSAyMDUuOTE0IDQ1LjUzNDFDMjA1LjU5NiA0Ni4yMTE0IDIwNS4zMTEgNDYuOTAxIDIwNS4wMjQgNDcuNTkxOUMyMDMuOTg1IDUwLjAwMDIgMjAyLjc4NSA1Mi4xNTUzIDIwMC4yNTEgNTMuMjMwMUMxOTkuNjYyIDUzLjQzNzEgMTk5LjA3IDUzLjYyNiAxOTguNDczIDUzLjgwOTFDMTk4LjAzNiA1My45NDk3IDE5Ny42IDU0LjA5MDUgMTk3LjE2MyA1NC4yMzE0QzE5Ni43MzQgNTQuMzY4IDE5Ni4zMDUgNTQuNTA0NSAxOTUuODc2IDU0LjY0MUMxOTMuNDg3IDU1LjQwNTUgMTkxLjM5MSA1Ni4xODc4IDE4OS4zMzkgNTcuNjc2NkMxODkuMTY3IDU3Ljc5NjQgMTg4Ljk5NiA1Ny45MTYyIDE4OC44MiA1OC4wMzk2QzE4OC40NDUgNTguMzAzNSAxODguMDc0IDU4LjU3MyAxODcuNzA0IDU4Ljg0NDFDMTg3LjkwMiA1Ny40OTk5IDE4OS4wMTEgNTYuODE2NyAxOTAuMDM5IDU2LjA0MkMxOTAuODkgNTUuNTI2OSAxOTEuNzcxIDU1LjA4OTUgMTkyLjY2NSA1NC42NTU2QzE5Ni41NjggNTIuNjgzNiAxOTguODY3IDUxLjI0MzkgMjAwLjQ3NSA0Ny4wODc1QzIwMS4zIDQ0Ljk4MjMgMjAyLjI0MiA0My4wNDI4IDIwNC4zNTUgNDEuOTk2OEMyMDYuNzQ5IDQwLjk2NDIgMjA5LjQzMSA0MC43Nzg2IDIxMS45ODUgNDEuMzMwOVoiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxjbGlwUGF0aCBpZD0iY2xpcDBfODU4XzUiPgo8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjE3NyIgZmlsbD0id2hpdGUiLz4KPC9jbGlwUGF0aD4KPC9kZWZzPgo8L3N2Zz4K';
  const logoMarkup = atob(LOGO_BASE64);
  const invoiceHTML = generateInvoiceHTML(participant, trip, invoiceNumber, invoiceDate, logoMarkup);
  // Render in an isolated iframe so Google Fonts only loads inside it,
  // preventing font/layout changes in the main app and reducing visible freeze.
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;height:1123px;border:none;visibility:hidden;pointer-events:none;';
  document.body.appendChild(iframe);
  try {
    // Write full invoice HTML (including <head> with Google Fonts link) into isolated iframe
    await new Promise((resolve) => {
      iframe.onload = resolve;
      setTimeout(resolve, 3000); // fallback timeout
      const iDoc = iframe.contentDocument;
      iDoc.open();
      iDoc.write(invoiceHTML);
      iDoc.close();
    });
    // Wait for fonts inside iframe to finish loading
    try {
      if (iframe.contentDocument.fonts) {
        await iframe.contentDocument.fonts.ready;
      }
    } catch (_) { /* ignore */ }
    // Yield to browser so UI can update before heavy canvas operation
    await new Promise(resolve => requestAnimationFrame(resolve));
    await new Promise(resolve => setTimeout(resolve, 100));
    const pageElement = iframe.contentDocument.querySelector('.page');
    if (!pageElement) {
      throw new Error('Invoice page element not found');
    }
    const canvas = await html2canvas(pageElement, {
      scale: 1.5,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      foreignObjectRendering: false,
    });
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });
    const imgData = canvas.toDataURL('image/png');
    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    return pdf.output('blob');
  } finally {
    document.body.removeChild(iframe);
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
  const tripDateStart = formatDate(trip.start_date, { format: 'long' });
  const tripDateEnd = formatDate(trip.end_date, { format: 'long' });
  const invoiceDateStr = formatDate(invoiceDate || new Date(), { format: 'long' });
  const packagePrice = Number(participant.package_price || trip.package_price || 0);
  // Calculate total additional charges
  const additionalChargesArray = participant.additional_charges || [];
  const totalAdditionalCharges = Array.isArray(additionalChargesArray)
    ? additionalChargesArray.reduce((sum, charge) => sum + Number(charge.amount || 0), 0)
    : 0;
  const grandTotal = packagePrice + totalAdditionalCharges;
  // Build additional charges breakdown
  let additionalChargesText = '';
  if (totalAdditionalCharges > 0 && Array.isArray(additionalChargesArray)) {
    additionalChargesText = additionalChargesArray
      .map(charge => `- ${charge.description}: ${formatPrice(charge.amount)}`)
      .join('\n');
  }
  const dpText = dpAmount > 0
    ? `DP / pembayaran diterima: ${formatPrice(dpAmount)}`
    : 'DP / pembayaran diterima: Belum ada';
  const paymentStatusText = remainingPayment > 0
    ? `Sisa pembayaran: ${formatPrice(remainingPayment)}`
    : 'Status pembayaran: LUNAS';
  const isPelni = (trip.trip_type && trip.trip_type.includes('Pelni')) || (trip.trip_name && trip.trip_name.includes('Pelni'));
  const bankName = isPelni ? 'Jago' : 'BRI';
  const accountName = isPelni ? 'Moch Robby Iskandar' : 'Fitra Baadilla';
  const accountNumber = isPelni ? '1004 1864 6434' : '4866 0102 3156 539';

  const paymentNote = remainingPayment > 0
    ? `Semoga persiapan perjalanannya lancar. Mohon melakukan pelunasan sebesar *${formatPrice(remainingPayment)}* sesuai detail rekening di bawah.\nSilakan hubungi kami jika ada pertanyaan atau jika pelunasan sudah dilakukan.`
    : `Terima kasih, pembayaran Anda sudah tercatat LUNAS.\nKami tunggu kedatangannya di Banda Neira!`;

  const message = `
*INVOICE NEJTRIP*
Halo ${participant.full_name || 'Peserta'},
Berikut rincian invoice perjalanan Anda:
*${trip.trip_name}*
${trip.trip_type || '-'} | ${trip.trip_category || '-'}
Tanggal trip: ${tripDateStart} - ${tripDateEnd}
${participant.meeting_point ? `Start point: ${participant.meeting_point}\n` : ''}
━━━━━━━━━━━━━━━━━━━━━━━
*DATA INVOICE*
Invoice untuk: ${participant.full_name || 'Peserta'}
Nomor invoice: ${invoiceNumber}
Tanggal invoice: ${invoiceDateStr}
━━━━━━━━━━━━━━━━━━━━━━━
*RINCIAN BIAYA*
Paket trip: ${formatPrice(packagePrice)}
${additionalChargesText ? `\nBiaya tambahan:\n${additionalChargesText}\n` : ''}
Total tagihan: ${formatPrice(grandTotal)}
${dpText}
━━━━━━━━━━━━━━━━━━━━━━━
*STATUS PEMBAYARAN*
${paymentStatusText}

${paymentNote}
━━━━━━━━━━━━━━━━━━━━━━━
*DETAIL REKENING*
Nama: ${accountName}
Bank: ${bankName}
No. Rekening: ${accountNumber}
━━━━━━━━━━━━━━━━━━━━━━━
Invoice PDF terlampir/akan dikirimkan melalui chat ini.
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
  const packagePrice = Number(participant.package_price || trip.package_price || 0);
  const additionalChargesArray = participant.additional_charges || [];
  const totalAdditionalCharges = Array.isArray(additionalChargesArray)
    ? additionalChargesArray.reduce((sum, charge) => sum + Number(charge.amount || 0), 0)
    : 0;
  const grandTotal = packagePrice + totalAdditionalCharges;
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
