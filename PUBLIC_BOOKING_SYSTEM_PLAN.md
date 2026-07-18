# Public Booking System - Rencana Lengkap

## 🎯 Tujuan
Membuat halaman booking publik dimana calon klien bisa:
1. Melihat daftar trip yang tersedia
2. Mengisi biodata sendiri
3. Memilih paket & add-ons
4. Mendapat invoice otomatis via email
5. Upload bukti bayar

Data otomatis masuk ke sistem admin tanpa perlu input ulang.

---

## 📋 Alur Lengkap

### Untuk Klien (User Experience)
```
1. Buka link: nejtrip.com/booking
   ↓
2. Lihat daftar trip tersedia (card view)
   - Foto trip
   - Nama trip
   - Tanggal
   - Harga mulai dari
   - Sisa slot
   ↓
3. Klik "Book Now" → Form booking
   - Biodata: Nama, Email, WhatsApp, Meeting Point
   - Pilih paket (jika ada pilihan)
   - Add-ons (opsional): Rental Alat, Asuransi, dll
   - Summary harga real-time
   ↓
4. Submit → Dapat:
   - Konfirmasi di layar
   - Email otomatis dengan invoice PDF
   - Link WhatsApp ke admin
   ↓
5. Transfer pembayaran
   ↓
6. Upload bukti via link di email
   atau WhatsApp
   ↓
7. Status otomatis update di sistem admin
```

### Untuk Admin (Backend Process)
```
1. Data masuk otomatis ke tabel `participants`
   - Status: "Isi Formulir" (belum bayar)
   ↓
2. Invoice PDF ter-generate otomatis
   ↓
3. Email terkirim otomatis (via Supabase Edge Function atau service lain)
   ↓
4. Notifikasi WhatsApp ke admin (opsional)
   ↓
5. Admin bisa:
   - Lihat booking baru di dashboard
   - Approve/reject booking
   - Update status manual jika perlu
   ↓
6. Saat klien upload bukti:
   - Notifikasi ke admin
   - Admin verifikasi pembayaran
   - Update status ke "DP" atau "Lunas"
```

---

## 🏗️ Arsitektur Teknis

### 1. **Public Pages** (tidak perlu login)
- `/booking` - Daftar trip tersedia
- `/booking/:tripId` - Detail trip & form booking
- `/booking/confirmation/:bookingId` - Halaman konfirmasi
- `/upload-proof/:bookingId` - Upload bukti bayar

### 2. **Database Changes**
```sql
-- Tambah kolom di tabel participants
ALTER TABLE participants ADD COLUMN booking_source VARCHAR DEFAULT 'admin';
  -- 'admin' atau 'public_booking'
ALTER TABLE participants ADD COLUMN booking_token UUID UNIQUE;
  -- Token unik untuk akses public (upload bukti, dll)

-- Tabel baru untuk upload bukti bayar
CREATE TABLE payment_proofs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_id UUID REFERENCES participants(id),
  file_url TEXT,
  upload_date TIMESTAMP DEFAULT NOW(),
  status VARCHAR DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  verified_by UUID REFERENCES user_roles(user_id),
  verified_at TIMESTAMP,
  notes TEXT
);

-- Tabel untuk trip yang di-publish ke public
CREATE TABLE published_trips (
  trip_id UUID PRIMARY KEY REFERENCES trips(id),
  is_published BOOLEAN DEFAULT false,
  max_capacity INTEGER,
  current_bookings INTEGER DEFAULT 0,
  booking_deadline DATE,
  published_at TIMESTAMP DEFAULT NOW()
);
```

### 3. **API Endpoints** (Supabase RLS)
```javascript
// Public endpoints (no auth required)
GET  /api/public/trips           // Daftar trip published
GET  /api/public/trips/:id       // Detail trip
POST /api/public/bookings        // Submit booking
POST /api/public/upload-proof    // Upload bukti bayar

// Protected endpoints (admin only)
GET  /api/admin/bookings         // Lihat semua booking
PUT  /api/admin/bookings/:id     // Update status booking
```

### 4. **File Upload**
- Gunakan Supabase Storage untuk bukti bayar
- Bucket: `payment-proofs`
- Akses: public read, authenticated write

### 5. **Email Service**
**Pilihan:**
- **Supabase Edge Function** + SendGrid/Mailgun
- **Resend.com** (recommended - mudah setup)
- **Amazon SES**

**Template Email:**
```
Subject: Konfirmasi Booking - [Trip Name]

Halo [Nama],

Terima kasih telah melakukan booking untuk trip:
📍 [Trip Name]
📅 [Tanggal]
💰 Total: Rp [Total Harga]

Invoice terlampir dalam PDF ini.

Silakan transfer ke:
Bank: BRI
Nama: Fitra Baadilla
Rekening: 4866 0102 3156 539

Setelah transfer, upload bukti bayar di:
[Link Upload]

atau kirim via WhatsApp:
[Link WhatsApp Admin]

Terima kasih!
Nejtrip Team
```

---

## 🔐 Security Considerations

1. **Rate Limiting**: Batasi submit booking per IP (hindari spam)
2. **CAPTCHA**: Tambahkan Google reCAPTCHA di form booking
3. **Validation**: Validasi email, phone, data input
4. **Token**: Generate unique token per booking untuk akses upload bukti
5. **RLS Policies**: 
   ```sql
   -- Public bisa read trip yang published
   CREATE POLICY "Public can view published trips"
   ON published_trips FOR SELECT
   USING (is_published = true);
   
   -- Public bisa insert booking baru
   CREATE POLICY "Public can create booking"
   ON participants FOR INSERT
   WITH CHECK (booking_source = 'public_booking');
   
   -- Public bisa upload proof dengan token valid
   CREATE POLICY "Public can upload proof with valid token"
   ON payment_proofs FOR INSERT
   USING (
     EXISTS (
       SELECT 1 FROM participants 
       WHERE id = payment_proofs.participant_id 
       AND booking_token = auth.jwt()->>'booking_token'
     )
   );
   ```

---

## 📱 UI/UX Design

### Landing Page `/booking`
```
┌─────────────────────────────────────┐
│  NEJTRIP - Booking Trip             │
│  [Search] [Filter: Date, Price]     │
├─────────────────────────────────────┤
│  ┌──────┐  ┌──────┐  ┌──────┐      │
│  │ Trip │  │ Trip │  │ Trip │      │
│  │  1   │  │  2   │  │  3   │      │
│  │ Foto │  │ Foto │  │ Foto │      │
│  │ Rp2M │  │ Rp3M │  │ Rp1.5M│     │
│  │[Book]│  │[Book]│  │[Book]│      │
│  └──────┘  └──────┘  └──────┘      │
└─────────────────────────────────────┘
```

### Form Booking `/booking/:tripId`
```
┌─────────────────────────────────────┐
│  ← Back to Trips                    │
│                                     │
│  BOOKING: Trip to Labuan Bajo      │
│  📅 20-25 Aug 2026                 │
│                                     │
│  Biodata Peserta:                  │
│  [Nama Lengkap*]                   │
│  [Email*]                          │
│  [WhatsApp*]                       │
│  [Meeting Point*] [Dropdown]       │
│                                     │
│  Paket: ⚪ Reguler  ⚪ VIP         │
│                                     │
│  Add-ons:                          │
│  ☐ Rental Alat Snorkel (+150k)    │
│  ☐ Asuransi Perjalanan (+100k)    │
│                                     │
│  ─────────────────────────────     │
│  Summary:                          │
│  Harga Paket:      Rp 2.000.000   │
│  Add-ons:          Rp   250.000   │
│  Total:            Rp 2.250.000   │
│                                     │
│  [BOOK NOW]                        │
└─────────────────────────────────────┘
```

---

## 🚀 Implementation Steps

### Phase 1: Backend (1-2 hari)
1. ✅ Database migration (tabel baru)
2. ✅ RLS policies untuk public access
3. ✅ API endpoints (Supabase functions)
4. ✅ File upload setup (Supabase Storage)

### Phase 2: Public Pages (2-3 hari)
1. ✅ Landing page `/booking`
2. ✅ Form booking `/booking/:tripId`
3. ✅ Confirmation page
4. ✅ Upload proof page

### Phase 3: Email & Automation (1-2 hari)
1. ✅ Setup email service (Resend.com)
2. ✅ Email template dengan invoice PDF
3. ✅ Auto-send email after booking

### Phase 4: Admin Dashboard Integration (1 hari)
1. ✅ Tambah tab "Public Bookings" di admin
2. ✅ Notifikasi booking baru
3. ✅ Approve/reject workflow

### Phase 5: Testing & Launch (1 hari)
1. ✅ End-to-end testing
2. ✅ Security audit
3. ✅ Deploy to production

**Total Estimasi: 6-9 hari kerja**

---

## 💰 Cost Estimate

1. **Supabase**: $0 (Free tier sudah cukup untuk mulai)
2. **Email Service (Resend)**: $0 untuk 3000 email/bulan (Free tier)
3. **Domain**: Sudah ada
4. **File Storage**: $0 (Free tier 1GB Supabase Storage)

**Total: $0 untuk launch** ✨

---

## 🎨 Branding & Style

- Gunakan warna existing: `#1e9dbf` (biru) dan `#f5921e` (orange)
- Font sama dengan admin dashboard
- Mobile-first responsive design
- Loading states & error handling yang clear
- Success animations setelah booking

---

## 📊 Metrics to Track

1. **Conversion Rate**: Berapa % visitor yang jadi booking
2. **Abandonment Rate**: Berapa % yang mulai form tapi tidak selesai
3. **Payment Upload Rate**: Berapa % yang upload bukti bayar
4. **Average Booking Time**: Berapa lama dari buka page sampai submit
5. **Peak Booking Hours**: Jam berapa booking paling banyak

---

## ❓ Questions to Discuss

1. **Trip Publish Control**: 
   - Admin pilih trip mana yang ditampilkan di public?
   - Atau semua trip otomatis muncul?

2. **Capacity Management**:
   - Set max capacity per trip?
   - Close booking otomatis saat full?

3. **Payment Verification**:
   - Auto-approve atau manual review?
   - Notifikasi kemana? (Email admin, WhatsApp, atau di dashboard)

4. **Booking Deadline**:
   - Berapa hari sebelum trip, booking ditutup?
   - Sistem otomatis close atau manual?

5. **Group Booking**:
   - Apakah support booking untuk group langsung?
   - Atau tetap per-person dulu?

6. **Cancellation Policy**:
   - Klien bisa cancel sendiri?
   - Refund policy bagaimana?

---

**Siap untuk mulai implementasi?** 🚀

Tolong konfirmasi:
1. Apakah flow ini sudah sesuai dengan kebutuhan Anda?
2. Ada yang ingin diubah atau ditambahkan?
3. Kita mulai dari Phase mana? (Saya rekomen mulai Phase 1: Backend dulu)
