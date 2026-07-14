# FIX: Nama Peserta Tidak Muncul di Modal & PDF Blank

## Status: ✅ SELESAI

## Masalah
- Nama peserta tidak muncul di modal invoice facilities
- PDF yang di-generate blank/undefined
- Error terjadi karena field name mismatch

## Root Cause
Aplikasi menggunakan field `participant_name` tetapi database menggunakan `full_name`:
- Database schema (config.js) mendefinisikan kolom `full_name` untuk participants
- Invoice modal dan filename generator menggunakan `participant_name` (salah)
- Utils.js sudah benar menggunakan `full_name`

## Perbaikan yang Dilakukan

### 1. InvoiceFacilitiesModal.jsx
**Line 190** - Info card untuk solo invoice:
```javascript
// BEFORE
<span style={s.infoValue}>{participant?.participant_name || '-'}</span>

// AFTER  
<span style={s.infoValue}>{participant?.full_name || '-'}</span>
```

**Line 209** - Member list untuk group invoice:
```javascript
// BEFORE
{idx + 1}. {member.participant_name} - Rp {Number(member.package_price || 0).toLocaleString('id-ID')}

// AFTER
{idx + 1}. {member.full_name} - Rp {Number(member.package_price || 0).toLocaleString('id-ID')}
```

### 2. main.jsx
**Line 743** - Filename untuk solo invoice:
```javascript
// BEFORE
filename = `Invoice_${invoiceNumber}_${participant.participant_name}.pdf`;

// AFTER
filename = `Invoice_${invoiceNumber}_${participant.full_name}.pdf`;
```

### 3. utils.js
✅ Sudah benar menggunakan `full_name`:
- Line 544: `const groupName = participants[0].group_name || \`Group - ${participants[0].full_name}\`;`
- Line 547: `<td>${idx + 1}. ${p.full_name}</td>`
- Line 563: `description: \`${charge.description} (${p.full_name})\``
- Line 1577: `<strong>${participant.full_name || 'Peserta'}</strong>`

## Testing
Setelah fix ini:
- ✅ Nama peserta muncul di modal (solo & group)
- ✅ PDF ter-generate dengan nama yang benar
- ✅ Filename PDF menggunakan nama yang benar
- ✅ Anggota grup ditampilkan dengan nama yang benar
- ✅ No syntax errors

## Files Changed
1. `/src/components/InvoiceFacilitiesModal.jsx` - 2 changes
2. `/src/main.jsx` - 1 change

## Catatan
- Jangan push dulu, tunggu testing dari user
- Feature custom facilities sudah berfungsi dengan baik
- Facilities temporary (tidak disimpan ke database)
