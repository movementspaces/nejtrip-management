// @ts-ignore
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

// @ts-ignore
declare const Deno: any;

// ── CORS Headers ──────────────────────────────────────────────────────
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// ── Config ────────────────────────────────────────────────────────────
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY') ?? '';
const NEJTRIP_ADMIN_EMAIL = 'nejtrip30@gmail.com';
// The FROM address must be a Resend-verified domain.
// For testing: use 'onboarding@resend.dev'
// For production: use something like 'booking@yourverifieddomain.com'
const FROM_EMAIL = Deno.env.get('FROM_EMAIL') ?? 'Nejtrip <onboarding@resend.dev>';
const VERCEL_URL = Deno.env.get('VERCEL_URL') ?? 'https://nejtrip.vercel.app';

// ── Helpers ───────────────────────────────────────────────────────────
function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateId(dateStr: string): string {
  if (!dateStr) return '-';
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  const d = new Date(dateStr + 'T00:00:00');
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

// ── Email Templates ───────────────────────────────────────────────────

function buildParticipantEmailHTML(data: {
  participantName: string;
  tripName: string;
  startDate: string;
  endDate: string;
  packageName: string;
  meetingPoint: string;
  totalPersons: number;
  totalPrice: number;
  bookingRef: string;
  transport?: string;
  persons?: Array<{ full_name: string }>;
}): string {
  const personsList = data.persons && data.persons.length > 1
    ? data.persons.map(p => p.full_name).join('<br/>')
    : data.participantName;

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Konfirmasi Booking Nejtrip</title>
</head>
<body style="margin:0;padding:0;background-color:#141517;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#141517;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#202225;border-radius:8px;overflow:hidden;">
          
          <!-- Header Banner (The Blue Part) -->
          <tr>
            <td style="background-color:#8ba5fd;padding:40px 20px;text-align:center;">
              <h1 style="color:white;margin:0;font-size:28px;letter-spacing:1px;font-weight:800;text-shadow:0 2px 4px rgba(0,0,0,0.1);">NEJTRIP</h1>
              <p style="color:rgba(255,255,255,0.9);margin:8px 0 0;font-size:14px;">Liburan Asyik, Proses Mudah</p>
            </td>
          </tr>
          
          <!-- Content Body -->
          <tr>
            <td style="padding:40px 32px;">
              <p style="color:#ffffff;font-size:16px;margin:0 0 16px;">Halo ${data.participantName},</p>
              <p style="color:#b9bbbe;font-size:15px;line-height:1.6;margin:0 0 32px;">
                Pendaftaran Anda berhasil! Berikut adalah detail booking Anda:
              </p>

              <!-- Section Title -->
              <div style="margin-bottom:24px;">
                <span style="display:inline-block;width:4px;height:18px;background-color:#8ba5fd;vertical-align:middle;margin-right:8px;border-radius:2px;"></span>
                <span style="color:#8ba5fd;font-size:18px;font-weight:600;vertical-align:middle;">Info Booking</span>
              </div>

              <!-- Details Table -->
              <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
                <tr>
                  <td style="color:#8e9297;padding:8px 0;width:35%;">No. Referensi</td>
                  <td style="color:#ffffff;padding:8px 0;font-weight:500;">${data.bookingRef}</td>
                </tr>
                <tr>
                  <td style="color:#8e9297;padding:8px 0;">Nama Trip</td>
                  <td style="color:#ffffff;padding:8px 0;font-weight:500;">${data.tripName}</td>
                </tr>
                <tr>
                  <td style="color:#8e9297;padding:8px 0;vertical-align:top;">Paket</td>
                  <td style="color:#ffffff;padding:8px 0;font-weight:500;line-height:1.5;">${data.packageName}<br/>Mepo: ${data.meetingPoint}</td>
                </tr>
                <tr>
                  <td style="color:#8e9297;padding:8px 0;vertical-align:top;">Peserta (${data.totalPersons}x)</td>
                  <td style="color:#ffffff;padding:8px 0;font-weight:500;line-height:1.5;">${personsList}</td>
                </tr>
                <tr>
                  <td style="color:#8e9297;padding:8px 0;">Tanggal</td>
                  <td style="color:#ffffff;padding:8px 0;font-weight:500;">${formatDateId(data.startDate)} – ${formatDateId(data.endDate)}</td>
                </tr>
                <tr>
                  <td style="color:#8e9297;padding:8px 0;">Total Biaya</td>
                  <td style="color:#ffffff;padding:8px 0;font-weight:500;">${formatRupiah(data.totalPrice)}</td>
                </tr>
              </table>

              <!-- Section Title: Pembayaran -->
              <div style="margin-top:32px;margin-bottom:20px;">
                <span style="display:inline-block;width:4px;height:18px;background-color:#f5921e;vertical-align:middle;margin-right:8px;border-radius:2px;"></span>
                <span style="color:#f5921e;font-size:16px;font-weight:600;vertical-align:middle;">Info Pembayaran DP</span>
              </div>
              <div style="background-color:#2f3136;border-radius:6px;padding:16px;">
                <p style="color:#b9bbbe;font-size:14px;margin:0 0 12px;">Silakan lakukan pembayaran DP ke rekening berikut:</p>
                <p style="color:#ffffff;font-size:14px;margin:4px 0;">Bank: <strong>${data.transport === 'Via Pelni' || (data.packageName && data.packageName.includes('Via Pelni')) ? 'Jago' : 'BRI'}</strong></p>
                <p style="color:#ffffff;font-size:14px;margin:4px 0;">Atas Nama: <strong>${data.transport === 'Via Pelni' || (data.packageName && data.packageName.includes('Via Pelni')) ? 'Moch Robby Iskandar' : 'Fitra Baadilla'}</strong></p>
                <p style="color:#8ba5fd;font-size:16px;font-weight:700;margin:8px 0 0;letter-spacing:1px;">${data.transport === 'Via Pelni' || (data.packageName && data.packageName.includes('Via Pelni')) ? '100418646434' : '4866-0102-3156-539'}</p>
              </div>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:0 32px 40px;text-align:center;">
              <p style="color:#ffffff;font-size:15px;line-height:1.6;margin-bottom:16px;">Semoga persiapan perjalanannya lancar. Silakan hubungi kami jika ada pertanyaan.</p>
              <p style="color:#8e9297;font-size:13px;line-height:1.5;">
                Kirimkan bukti transfer via WhatsApp ke admin Nejtrip setelah melakukan pembayaran.<br/>
                Tim Nejtrip akan menghubungi Anda dalam waktu 1x24 jam.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildAdminNotificationHTML(data: {
  participantName: string;
  email: string;
  phone: string;
  tripName: string;
  packageName: string;
  meetingPoint: string;
  totalPersons: number;
  totalPrice: number;
  bookingRef: string;
  persons?: Array<{ full_name: string; phone?: string }>;
  source: string;
  timestamp: string;
  transport?: string;
}): string {
  const personsList = data.persons && data.persons.length > 1
    ? data.persons.map(p => p.full_name).join('<br/>')
    : data.participantName;

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Booking Baru Masuk</title>
</head>
<body style="margin:0;padding:0;background-color:#f9fafb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:12px;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);overflow:hidden;">
          
          <!-- Header Banner (The Blue Part) -->
          <tr>
            <td style="background-color:#8ba5fd;padding:32px 20px;text-align:center;">
              <div style="background-color:rgba(255,255,255,0.2);display:inline-block;padding:12px 24px;border-radius:50px;">
                <span style="color:white;font-size:20px;font-weight:700;">🔔 Pesanan Baru</span>
              </div>
            </td>
          </tr>
          
          <!-- Content Body -->
          <tr>
            <td style="padding:40px 32px;">
              <p style="color:#111827;font-size:16px;margin:0 0 16px;">Hi Admin Nejtrip,</p>
              <p style="color:#4b5563;font-size:15px;line-height:1.6;margin:0 0 32px;">
                Ada pesanan baru masuk dari <strong>${data.source === 'public_form' ? 'Website Booking' : 'Dashboard'}</strong>:
              </p>

              <!-- Section Title -->
              <div style="margin-bottom:24px;">
                <span style="display:inline-block;width:4px;height:18px;background-color:#8ba5fd;vertical-align:middle;margin-right:8px;border-radius:2px;"></span>
                <span style="color:#8ba5fd;font-size:18px;font-weight:600;vertical-align:middle;">Order Info</span>
              </div>

              <!-- Details Table -->
              <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
                <tr>
                  <td style="color:#6b7280;padding:8px 0;width:35%;">Order Number</td>
                  <td style="color:#111827;padding:8px 0;font-weight:500;">${data.bookingRef}</td>
                </tr>
                <tr>
                  <td style="color:#6b7280;padding:8px 0;">Customer Name</td>
                  <td style="color:#111827;padding:8px 0;font-weight:500;">${data.participantName}</td>
                </tr>
                <tr>
                  <td style="color:#6b7280;padding:8px 0;">Phone</td>
                  <td style="color:#111827;padding:8px 0;font-weight:500;">
                    <a href="https://wa.me/${data.phone?.replace(/[^0-9]/g, '')}" style="color:#2563eb;text-decoration:none;">${data.phone || '-'}</a>
                  </td>
                </tr>
                <tr>
                  <td style="color:#6b7280;padding:8px 0;">Product Name</td>
                  <td style="color:#111827;padding:8px 0;font-weight:500;">${data.tripName}</td>
                </tr>
                <tr>
                  <td style="color:#6b7280;padding:8px 0;vertical-align:top;">Sales Option</td>
                  <td style="color:#111827;padding:8px 0;font-weight:500;line-height:1.5;">${data.packageName}</td>
                </tr>
                <tr>
                  <td style="color:#6b7280;padding:8px 0;vertical-align:top;">Quantity</td>
                  <td style="color:#111827;padding:8px 0;font-weight:500;line-height:1.5;">${data.totalPersons} Orang<br/><span style="color:#6b7280;font-size:13px;font-weight:normal;">(${personsList})</span></td>
                </tr>
                <tr>
                  <td style="color:#6b7280;padding:8px 0;">Timestamp</td>
                  <td style="color:#111827;padding:8px 0;font-weight:500;">${data.timestamp}</td>
                </tr>
                <tr>
                  <td style="color:#6b7280;padding:8px 0;">Order Amount</td>
                  <td style="color:#111827;padding:8px 0;font-weight:bold;font-size:15px;">${formatRupiah(data.totalPrice)}</td>
                </tr>
              </table>

              <!-- Button -->
              <div style="text-align:center;margin-top:40px;">
                <a href="${VERCEL_URL}" style="display:inline-block;background-color:#8ba5fd;color:#ffffff;font-weight:600;font-size:15px;text-decoration:none;padding:14px 32px;border-radius:6px;">
                  Lihat Detail di Dashboard
                </a>
              </div>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:0 32px 40px;text-align:center;">
              <p style="color:#8e9297;font-size:13px;line-height:1.5;">
                Reminder: Segera hubungi peserta via WhatsApp untuk follow-up pembayaran DP.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ── Main Handler ──────────────────────────────────────────────────────
serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await req.json();

    const {
      participantEmail,  // email peserta pertama (pemesan)
      participantName,   // nama peserta pertama
      tripName,
      startDate,
      endDate,
      packageName,
      meetingPoint,
      totalPersons,
      totalPrice,
      bookingRef,
      persons,           // array semua peserta
      phone,
      source = 'public_form',
      transport,
    } = body;

    if (!RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY is not configured. Please add it as a Supabase secret.');
    }

    const timestamp = new Date().toLocaleString('id-ID', {
      timeZone: 'Asia/Jakarta',
      dateStyle: 'long',
      timeStyle: 'short',
    });

    const emailsSent: string[] = [];
    const errors: string[] = [];

    // ── 1. Email ke peserta (jika ada email) ──────────────────────────
    if (participantEmail) {
      const participantHTML = buildParticipantEmailHTML({
        participantName,
        tripName,
        startDate,
        endDate,
        packageName,
        meetingPoint,
        totalPersons,
        totalPrice,
        bookingRef,
        persons,
        transport,
      });

      const participantRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: FROM_EMAIL,
          to: [participantEmail],
          reply_to: NEJTRIP_ADMIN_EMAIL,
          subject: `✅ Pendaftaran Trip Berhasil — ${tripName}`,
          html: participantHTML,
        }),
      });

      if (participantRes.ok) {
        emailsSent.push(`participant:${participantEmail}`);
      } else {
        const err = await participantRes.text();
        errors.push(`participant_email:${err}`);
        console.error('Failed to send participant email:', err);
      }
    }

    // ── 2. Email notifikasi ke admin Nejtrip ──────────────────────────
    const adminHTML = buildAdminNotificationHTML({
      participantName,
      email: participantEmail || '-',
      phone: phone || '-',
      tripName,
      packageName,
      meetingPoint,
      totalPersons,
      totalPrice,
      bookingRef,
      persons,
      source,
      timestamp,
      transport,
    });

    const adminRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [NEJTRIP_ADMIN_EMAIL],
        subject: `🔔 [BOOKING BARU] ${participantName} — ${tripName}`,
        html: adminHTML,
      }),
    });

    if (adminRes.ok) {
      emailsSent.push(`admin:${NEJTRIP_ADMIN_EMAIL}`);
    } else {
      const err = await adminRes.text();
      errors.push(`admin_email:${err}`);
      console.error('Failed to send admin notification email:', err);
    }

    // ── Response ──────────────────────────────────────────────────────
    return new Response(
      JSON.stringify({
        success: emailsSent.length > 0,
        emailsSent,
        errors: errors.length > 0 ? errors : undefined,
      }),
      {
        status: errors.length === 0 ? 200 : 207,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Edge function error:', message);
    return new Response(
      JSON.stringify({ success: false, error: message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
