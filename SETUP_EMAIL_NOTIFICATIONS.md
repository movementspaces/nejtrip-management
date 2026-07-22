# Setup Email Notifications — Nejtrip

Panduan ini menjelaskan cara mengaktifkan notifikasi email otomatis saat ada booking baru.

---

## Ringkasan

- **Email peserta**: Konfirmasi booking dikirim ke email yang diisi di form
- **Email admin**: Notifikasi booking baru dikirim ke `nejtrip30@gmail.com`
- **Trigger**: Booking dari form publik (`booking.html`) **dan** saat admin menambah peserta via dashboard
- **Provider email**: [Resend](https://resend.com) (gratis 3.000 email/bulan)

---

## Langkah 1: Daftar & Setup Resend

1. Buka https://resend.com dan klik **Sign Up** (gratis, tidak butuh kartu kredit)
2. Verifikasi email, lalu masuk ke dashboard
3. Di sidebar kiri, klik **API Keys** → **Create API Key**
   - Name: `nejtrip-production`
   - Permission: `Sending access`
4. Klik **Add** → **salin API key** (hanya tampil sekali!)

> ⚠️ **Tentang alamat pengirim (FROM)**:
> 
> Secara default, di tier gratis Resend kamu hanya bisa kirim dari domain Resend sendiri 
> (`onboarding@resend.dev`) yang terbatas untuk testing.
> 
> **Untuk production**, verifikasi domain kamu di Resend:
> - Klik **Domains** → **Add Domain**
> - Masukkan domain (contoh: `nejtrip.id` atau domain yang kamu punya)
> - Tambahkan DNS records sesuai instruksi Resend
> - Setelah verified, ubah `FROM_EMAIL` di secrets (lihat Langkah 3)

---

## Langkah 2: Install Supabase CLI

```bash
# macOS (via Homebrew)
brew install supabase/tap/supabase

# Atau via npm
npm install -g supabase
```

Login ke Supabase CLI:
```bash
supabase login
```
(Akan membuka browser, login dengan akun Supabase kamu)

---

## Langkah 3: Link Project Supabase

Di folder project Nejtrip:
```bash
cd /Users/iyam/Documents/Nejtrip
supabase link --project-ref britgszpwwesssulmpta
```

---

## Langkah 4: Set Secrets di Supabase

Tambahkan API key Resend sebagai secret (jangan hardcode di kode!):

```bash
# Ganti RESEND_API_KEY_MU dengan API key dari Resend
supabase secrets set RESEND_API_KEY=RESEND_API_KEY_MU

# Untuk production dengan domain verified (contoh):
# supabase secrets set FROM_EMAIL="Nejtrip <noreply@nejtrip.id>"

# URL dashboard Vercel (untuk link di email admin)
supabase secrets set VERCEL_URL=https://nejtrip-management.vercel.app
```

---

## Langkah 5: Deploy Edge Function

```bash
cd /Users/iyam/Documents/Nejtrip
supabase functions deploy send-booking-email --no-verify-jwt
```

> `--no-verify-jwt` diperlukan karena Edge Function dipanggil dari `booking.html` (anonymous) 
> dengan Authorization header yang memakai anon key Supabase.

Cek apakah berhasil deploy di: 
**Supabase Dashboard → Edge Functions → send-booking-email**

---

## Langkah 6: Test Edge Function

Jalankan test di terminal:

```bash
curl -X POST 'https://britgszpwwesssulmpta.supabase.co/functions/v1/send-booking-email' \
  -H 'Authorization: Bearer SUPABASE_ANON_KEY_MU' \
  -H 'Content-Type: application/json' \
  -d '{
    "participantEmail": "test@gmail.com",
    "participantName": "Test User",
    "phone": "08123456789",
    "tripName": "Trip Banda Neira Test",
    "startDate": "2026-08-05",
    "endDate": "2026-08-08",
    "packageName": "4D3N via Pelni — Ambon",
    "meetingPoint": "Ambon",
    "totalPersons": 1,
    "totalPrice": 3200000,
    "bookingRef": "NEJ-TEST001",
    "source": "public_form"
  }'
```

Jika berhasil, kamu akan menerima email di `test@gmail.com` dan `nejtrip30@gmail.com`.

---

## Troubleshooting

| Problem | Solusi |
|---------|--------|
| `RESEND_API_KEY is not configured` | Jalankan ulang `supabase secrets set RESEND_API_KEY=...` |
| Email tidak terkirim ke peserta | Pastikan peserta mengisi email di form. Jika kosong, hanya admin yang dapat notifikasi. |
| `400 Bad Request` dari Resend | Cek FROM_EMAIL — di tier gratis harus `onboarding@resend.dev` |
| Email masuk spam | Verifikasi domain di Resend dan tambahkan DNS records SPF/DKIM |
| Edge Function tidak bisa dipanggil | Cek apakah deploy sukses di Supabase Dashboard → Edge Functions |

---

## Cara Kerja

```
Peserta isi form booking.html
        ↓
Data disimpan ke Supabase (tabel participants)
        ↓
fetch() ke Edge Function /send-booking-email (fire-and-forget)
        ↓
Edge Function memanggil Resend API
        ↓
Resend mengirim:
  1. Email ke peserta (jika ada email) ← konfirmasi booking
  2. Email ke nejtrip30@gmail.com    ← notifikasi booking baru
```

**Fire-and-forget**: Email dikirim di background. Jika gagal, peserta tetap masuk ke halaman sukses. Error dicatat di browser console dan Supabase Edge Function logs.

---

## Melihat Logs Edge Function

Di Supabase Dashboard → **Edge Functions** → **send-booking-email** → **Logs**

Atau via CLI:
```bash
supabase functions logs send-booking-email
```
