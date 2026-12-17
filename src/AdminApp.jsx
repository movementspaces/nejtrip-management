import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { LogOut, Menu, X, User, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import './styles.css';

import { tables, navSections, navIconMap, money } from './config.js';
import {
  defaultForm, normalizePayload, inputValue,
  usernameToEmail, emailToUsername,
  buildStats, formatRowLabel, displayValue,
  generateTripCode, getUniqueExpenses, toWhatsAppUrl, isValidWhatsAppLink, openWhatsAppLink,
  formatMessageNewParticipant, formatMessageItineraryUpdate, formatMessageGroupUpdate,
  getDefaultFacilities
} from './utils.js';

import { LoginPage }     from './components/LoginPage.jsx';
import { Modal }         from './components/Modal.jsx';
import { Toast }         from './components/Toast.jsx';
import { ConfirmModal }  from './components/ConfirmModal.jsx';
import { ChatPreviewModal } from './components/ChatPreviewModal.jsx';
import { ExpenseForm }   from './components/ExpenseForm.jsx';
import { ExpenseModal }  from './components/ExpenseModal.jsx';
import { ExpensesPanel } from './components/ExpensesPanel.jsx';
import { InvoiceFacilitiesModal } from './components/InvoiceFacilitiesModal.jsx';
import { ItinerarySimpleForm } from './components/ItinerarySimpleForm.jsx';
import { ItinerarySimpleEditForm } from './components/ItinerarySimpleEditForm.jsx';
import { ItinerariesPanel } from './components/ItinerariesPanel.jsx';
import { EvaluationForm } from './components/EvaluationForm.jsx';
import { EvaluationsPanel } from './components/EvaluationsPanel.jsx';
import { ParticipantFormView } from './components/ParticipantFormView.jsx';
import { ParticipantEditView } from './components/ParticipantEditView.jsx';
import { TablePanel }    from './components/TablePanel.jsx';
import { ParticipantsPanel } from './components/ParticipantsPanel.jsx';
import { TripFormView }    from './components/TripFormView.jsx';
import { CashflowPanel }   from './components/CashflowPanel.jsx';
import { DashboardView, RealtimeClock } from './views/DashboardView.jsx';

const supabaseUrl     = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// ── EmailJS Configuration ──────────────────────────────────────────────
// Ganti dengan kredensial EmailJS Anda
const EMAILJS_SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_uz7y5pr';
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_34bryze';
const EMAILJS_PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'aYp90qMg0Zc8i3csC';

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
}
function formatDateId(dateStr) {
  if (!dateStr) return '-';
  const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const d = new Date(dateStr + 'T00:00:00');
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

// ── HTML Template Generators ──────────────────────────────────────────
function buildParticipantEmailHTML(data) {
  const personsList = data.persons && data.persons.length > 1
    ? data.persons.map(p => p.full_name).join('<br/>')
    : data.participantName;

  const logoUrl = 'https://www.nejtrip.com/images/twotone.png';
  const isPelni = data.transport === 'Via Pelni' || (data.packageName && data.packageName.includes('Via Pelni'));
  const bankName = isPelni ? 'Jago' : 'BRI';
  const accountName = isPelni ? 'Moch Robby Iskandar' : 'Fitra Baadilla';
  const accountNumber = isPelni ? '100418646434' : '4866-0102-3156-539';

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Konfirmasi Booking</title>
</head>
<body style="margin:0;padding:0;background-color:#f9fafb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;padding:40px 20px;"><tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:12px;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1),0 2px 4px -1px rgba(0,0,0,0.06);overflow:hidden;">
      
      <!-- Header with Logo -->
      <tr>
        <td style="background-color:#ffffff;padding:32px 32px 24px;text-align:center;border-bottom:1px solid #f3f4f6;">
          <img src="${logoUrl}" alt="Nejtrip Logo" height="40" style="display:block;margin:0 auto 16px;max-width:120px;height:auto;" />
          <h1 style="color:#2563eb;margin:0;font-size:22px;font-weight:700;letter-spacing:-0.5px;">Konfirmasi Booking</h1>
        </td>
      </tr>
      
      <!-- Body Content -->
      <tr>
        <td style="padding:32px;">
          <p style="color:#1f2937;font-size:16px;margin:0 0 16px;font-weight:600;">Halo ${data.participantName},</p>
          <p style="color:#4b5563;font-size:15px;line-height:1.6;margin:0 0 24px;">
            Pendaftaran Anda berhasil! Berikut adalah detail booking Anda:
          </p>
          
          <!-- Summary Table -->
          <table width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;margin-bottom:24px;">
            <tr>
              <td style="padding:12px 16px;color:#6b7280;background-color:#f9fafb;border-bottom:1px solid #e5e7eb;width:40%;">No. Referensi</td>
              <td style="padding:12px 16px;color:#111827;font-weight:500;text-align:right;border-bottom:1px solid #e5e7eb;">${data.bookingRef}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;color:#6b7280;background-color:#f9fafb;border-bottom:1px solid #e5e7eb;">Nama Trip</td>
              <td style="padding:12px 16px;color:#111827;font-weight:500;text-align:right;border-bottom:1px solid #e5e7eb;">${data.tripName}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;color:#6b7280;background-color:#f9fafb;border-bottom:1px solid #e5e7eb;vertical-align:top;">Paket</td>
              <td style="padding:12px 16px;color:#111827;font-weight:500;text-align:right;border-bottom:1px solid #e5e7eb;line-height:1.5;">${data.packageName}<br/>Mepo: ${data.meetingPoint}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;color:#6b7280;background-color:#f9fafb;border-bottom:1px solid #e5e7eb;vertical-align:top;">Peserta (${data.totalPersons}x)</td>
              <td style="padding:12px 16px;color:#111827;font-weight:500;text-align:right;border-bottom:1px solid #e5e7eb;line-height:1.5;">${personsList}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;color:#6b7280;background-color:#f9fafb;border-bottom:1px solid #e5e7eb;">Tanggal</td>
              <td style="padding:12px 16px;color:#111827;font-weight:500;text-align:right;border-bottom:1px solid #e5e7eb;">${formatDateId(data.startDate)} – ${formatDateId(data.endDate)}</td>
            </tr>
            ${Array.isArray(data.additionalCharges) && data.additionalCharges.length > 0 ? `
            <tr>
              <td style="padding:12px 16px;color:#6b7280;background-color:#f9fafb;border-bottom:1px solid #e5e7eb;">Biaya Paket Dasar</td>
              <td style="padding:12px 16px;color:#111827;font-weight:500;text-align:right;border-bottom:1px solid #e5e7eb;">Rp ${Number(data.basePackagePrice).toLocaleString('id-ID')}</td>
            </tr>
            ${data.additionalCharges.map(c => `
            <tr>
              <td style="padding:12px 16px;color:#6b7280;background-color:#f9fafb;border-bottom:1px solid #e5e7eb;">+ ${c.description || 'Tambahan'}</td>
              <td style="padding:12px 16px;color:#111827;font-weight:500;text-align:right;border-bottom:1px solid #e5e7eb;">Rp ${Number(c.amount).toLocaleString('id-ID')}</td>
            </tr>`).join('')}
            ` : ''}
            <tr>
              <td style="padding:12px 16px;color:#6b7280;background-color:#f9fafb;">Total Biaya</td>
              <td style="padding:12px 16px;color:#111827;font-weight:700;text-align:right;">${formatRupiah(data.totalPrice)}</td>
            </tr>
          </table>

          <div style="background-color:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:20px;margin-top:24px;">
            <p style="color:#431407;font-size:15px;margin:0 0 12px;font-weight:500;">Silakan lakukan pembayaran DP ke rekening berikut:</p>
            <p style="color:#6b7280;font-size:13px;margin:0 0 12px;text-transform:uppercase;font-weight:600;letter-spacing:0.5px;">Informasi Rekening Pembayaran</p>
            <div style="background-color:#ffffff;padding:16px;border-radius:6px;border:1px solid #e5e7eb;">
              <p style="color:#374151;font-size:14px;margin:0 0 8px;">Bank: <strong>${bankName}</strong></p>
              <p style="color:#374151;font-size:14px;margin:0 0 8px;">Atas Nama: <strong>${accountName}</strong></p>
              <p style="color:#2563eb;font-size:18px;font-weight:700;margin:0;">${accountNumber}</p>
            </div>
            <p style="color:#4b5563;font-size:13px;margin:12px 0 0;line-height:1.5;">Harap transfer dan kirimkan bukti ke WhatsApp admin agar booking Anda tidak hangus.</p>
          </div>
        </td>
      </tr>
      
      <!-- Footer -->
      <tr>
        <td style="background-color:#f9fafb;padding:24px 32px;text-align:center;border-top:1px solid #f3f4f6;">
          <p style="color:#4b5563;font-size:14px;line-height:1.6;margin:0 0 8px;font-weight:500;">Semoga persiapan perjalanannya lancar. Silakan hubungi kami jika ada pertanyaan.</p>
          <p style="color:#6b7280;font-size:13px;line-height:1.5;margin:0;">
            Kirimkan bukti transfer via WhatsApp ke admin Nejtrip setelah melakukan pembayaran.<br/>
            Tim Nejtrip akan menghubungi Anda dalam waktu 1x24 jam.
          </p>
        </td>
      </tr>
    </table>
  </td></tr></table>
</body>
</html>`;
}

function buildAdminNotificationHTML(data) {
  const personsList = data.persons && data.persons.length > 1
    ? data.persons.map(p => p.full_name).join('<br/>')
    : data.participantName;
  const timestamp = new Date().toLocaleString('id-ID');
  
  return `<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><title>Booking Baru</title></head>
<body style="margin:0;padding:0;background-color:#f9fafb;font-family:sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;padding:40px 0;"><tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:12px;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);overflow:hidden;">
      <tr>
        <td style="background-color:#8ba5fd;padding:32px 20px;text-align:center;">
          <div style="background-color:rgba(255,255,255,0.2);display:inline-block;padding:12px 24px;border-radius:50px;"><span style="color:white;font-size:20px;font-weight:bold;">🔔 Pesanan Baru</span></div>
        </td>
      </tr>
      <tr>
        <td style="padding:40px 32px;">
          <p style="color:#111827;font-size:16px;">Hi Admin Nejtrip,</p>
          <p style="color:#4b5563;font-size:15px;line-height:1.6;margin-bottom:32px;">Ada pesanan baru masuk dari <strong>${data.source === 'public_form' ? 'Website Booking' : 'Dashboard'}</strong>:</p>
          <div style="margin-bottom:24px;"><span style="display:inline-block;width:4px;height:18px;background-color:#8ba5fd;vertical-align:middle;margin-right:8px;"></span><span style="color:#8ba5fd;font-size:18px;font-weight:600;">Order Info</span></div>
          <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
            <tr><td style="color:#6b7280;padding:8px 0;width:35%;">Order Number</td><td style="color:#111827;padding:8px 0;font-weight:500;">${data.bookingRef}</td></tr>
            <tr><td style="color:#6b7280;padding:8px 0;">Customer Name</td><td style="color:#111827;padding:8px 0;font-weight:500;">${data.participantName}</td></tr>
            <tr><td style="color:#6b7280;padding:8px 0;">Phone</td><td style="color:#111827;padding:8px 0;font-weight:500;">${data.phone || '-'}</td></tr>
            <tr><td style="color:#6b7280;padding:8px 0;">Product Name</td><td style="color:#111827;padding:8px 0;font-weight:500;">${data.tripName}</td></tr>
            <tr><td style="color:#6b7280;padding:8px 0;vertical-align:top;">Sales Option</td><td style="color:#111827;padding:8px 0;line-height:1.5;font-weight:500;">${data.packageName}</td></tr>
            <tr><td style="color:#6b7280;padding:8px 0;vertical-align:top;">Quantity</td><td style="color:#111827;padding:8px 0;line-height:1.5;font-weight:500;">${data.totalPersons} Orang<br/><span style="color:#6b7280;font-size:13px;font-weight:normal;">(${personsList})</span></td></tr>
            <tr><td style="color:#6b7280;padding:8px 0;">Timestamp</td><td style="color:#111827;padding:8px 0;font-weight:500;">${timestamp}</td></tr>
            <tr><td style="color:#6b7280;padding:8px 0;">Order Amount</td><td style="color:#111827;padding:8px 0;font-weight:bold;font-size:15px;">${formatRupiah(data.totalPrice)}</td></tr>
          </table>
          <div style="text-align:center;margin-top:40px;">
            <a href="https://nejtrip-management.vercel.app" style="display:inline-block;background-color:#8ba5fd;color:#ffffff;font-weight:bold;font-size:15px;text-decoration:none;padding:14px 32px;border-radius:6px;">Lihat Detail di Dashboard</a>
          </div>
        </td>
      </tr>
      <tr><td style="padding:0 32px 40px;text-align:center;"><p style="color:#8e9297;font-size:13px;">Reminder: Segera hubungi peserta via WhatsApp untuk follow-up pembayaran DP.</p></td></tr>
    </table>
  </td></tr></table>
</body>
</html>`;
}

// ── Email notification helper ────────────────────────────────────────
async function sendEmailNotification(payload) {
  if (EMAILJS_SERVICE_ID === 'SERVICE_ID_ANDA') {
    console.warn('EmailJS not configured yet. Skipping email.');
    return;
  }
  
  try {
    // 1. Email Admin
    const adminHTML = buildAdminNotificationHTML(payload);
    await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: {
          to_email: 'nejtrip30@gmail.com', // Admin email
          subject: `🔔 [BOOKING BARU] ${payload.participantName} — ${payload.tripName}`,
          html_content: adminHTML
        }
      }),
    });

    // 2. Email Peserta (jika ada email)
    if (payload.participantEmail) {
      const participantHTML = buildParticipantEmailHTML(payload);
      await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          template_params: {
            to_email: payload.participantEmail,
            subject: `✅ Pendaftaran Trip Berhasil — ${payload.tripName}`,
            html_content: participantHTML
          }
        }),
      });
    }

    console.log('Email notifications sent via EmailJS');
  } catch (err) {
    console.warn('Email notification failed:', err.message);
  }
}

// ── Invoice Email Helper ───────────────────────────────────────────────
function buildInvoiceEmailHTML(data, type) {
  const isLunas = type === 'LUNAS';
  const title = isLunas ? 'Bukti Pelunasan' : 'Invoice Sisa Pembayaran';
  const headerColor = isLunas ? '#10b981' : '#f5921e';
  const logoUrl = 'https://www.nejtrip.com/images/twotone.png';
  
  // Format Date (DD MMM YYYY)
  let formattedDate = '-';
  if (data.startDate) {
    const d = new Date(data.startDate);
    formattedDate = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  const isPelni = data.transport === 'Via Pelni' || (data.tripName && data.tripName.includes('Pelni'));
  const bankName = isPelni ? 'Jago' : 'BRI';
  const accountName = isPelni ? 'Moch Robby Iskandar' : 'Fitra Baadilla';
  const accountNumber = isPelni ? '100418646434' : '4866-0102-3156-539';

  const tagihanBox = isLunas ? `
    <div style="background-color:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;padding:20px;text-align:center;margin-top:24px;">
      <p style="color:#065f46;font-size:16px;margin:0 0 8px;font-weight:600;">Telah Dibayar Lunas</p>
      <p style="color:#10b981;font-size:28px;font-weight:800;margin:0;letter-spacing:-0.5px;">Rp ${Number(data.totalAmount).toLocaleString('id-ID')}</p>
    </div>
    <p style="color:#4b5563;font-size:15px;line-height:1.6;margin-top:24px;text-align:center;">
      Terima kasih, pembayaran Anda sudah tercatat LUNAS. Kami tunggu kedatangannya di Banda Neira!
    </p>
  ` : `
    <div style="background-color:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:20px;margin-top:24px;">
      <p style="color:#431407;font-size:15px;margin:0 0 12px;font-weight:500;">Sisa yang harus ditransfer:</p>
      <p style="color:#ea580c;font-size:24px;font-weight:800;margin:0 0 16px;letter-spacing:-0.5px;">Rp ${Number(data.remainingAmount).toLocaleString('id-ID')}</p>
      
      <div style="background-color:#ffffff;border-left:4px solid #f97316;padding:12px;margin-bottom:16px;border-radius:0 4px 4px 0;box-shadow:0 1px 2px rgba(0,0,0,0.05);">
        <p style="color:#c2410c;font-size:13px;margin:0 0 4px;font-weight:700;">⏰ Tenggat Pelunasan</p>
        <p style="color:#4b5563;font-size:13px;margin:0;line-height:1.5;">Selambat-lambatnya pada saat kedatangan di titik kumpul (H-0: <strong>${formattedDate}</strong>).</p>
      </div>
      
      <p style="color:#6b7280;font-size:13px;margin:0 0 12px;text-transform:uppercase;font-weight:600;letter-spacing:0.5px;">Informasi Rekening Pembayaran</p>
      <div style="background-color:#ffffff;padding:16px;border-radius:6px;border:1px solid #e5e7eb;">
        <p style="color:#374151;font-size:14px;margin:0 0 8px;">Bank: <strong>${bankName}</strong></p>
        <p style="color:#374151;font-size:14px;margin:0 0 8px;">Atas Nama: <strong>${accountName}</strong></p>
        <p style="color:#2563eb;font-size:18px;font-weight:700;margin:0;">${accountNumber}</p>
      </div>
    </div>
    <p style="color:#4b5563;font-size:15px;line-height:1.6;margin-top:24px;">
      Semoga persiapan perjalanannya lancar. Mohon melakukan pelunasan sesuai detail rekening di atas.
    </p>
  `;

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f9fafb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;padding:40px 20px;"><tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:12px;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1),0 2px 4px -1px rgba(0,0,0,0.06);overflow:hidden;">
      
      <!-- Header with Logo -->
      <tr>
        <td style="background-color:#ffffff;padding:32px 32px 24px;text-align:center;border-bottom:1px solid #f3f4f6;">
          <img src="${logoUrl}" alt="Nejtrip Logo" height="40" style="display:block;margin:0 auto 16px;max-width:200px;height:auto;" />
          <h1 style="color:${headerColor};margin:0;font-size:22px;font-weight:700;letter-spacing:-0.5px;">${title}</h1>
        </td>
      </tr>
      
      <!-- Body Content -->
      <tr>
        <td style="padding:32px;">
          <p style="color:#1f2937;font-size:16px;margin:0 0 16px;font-weight:600;">Halo ${data.participantName},</p>
          <p style="color:#4b5563;font-size:15px;line-height:1.6;margin:0 0 24px;">
            ${isLunas 
              ? 'Terima kasih! Pembayaran trip Anda telah kami terima secara lunas. Berikut adalah tanda terima resminya:'
              : 'Terima kasih, pembayaran DP Anda telah kami terima! Berikut rincian pembayaran dan sisa tagihan Anda yang perlu diselesaikan:'}
          </p>
          
          <!-- Summary Table -->
          <table width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
            <tr>
              <td style="padding:12px 16px;color:#6b7280;background-color:#f9fafb;border-bottom:1px solid #e5e7eb;width:40%;">Nama Trip</td>
              <td style="padding:12px 16px;color:#111827;font-weight:500;text-align:right;border-bottom:1px solid #e5e7eb;">${data.tripName}</td>
            </tr>
            ${Array.isArray(data.additionalCharges) && data.additionalCharges.length > 0 ? `
            <tr>
              <td style="padding:12px 16px;color:#6b7280;background-color:#f9fafb;border-bottom:1px solid #e5e7eb;">Biaya Paket Dasar</td>
              <td style="padding:12px 16px;color:#111827;font-weight:500;text-align:right;border-bottom:1px solid #e5e7eb;">Rp ${Number(data.basePackagePrice).toLocaleString('id-ID')}</td>
            </tr>
            ${data.additionalCharges.map(c => `
            <tr>
              <td style="padding:12px 16px;color:#6b7280;background-color:#f9fafb;border-bottom:1px solid #e5e7eb;">+ ${c.description || 'Tambahan'}</td>
              <td style="padding:12px 16px;color:#111827;font-weight:500;text-align:right;border-bottom:1px solid #e5e7eb;">Rp ${Number(c.amount).toLocaleString('id-ID')}</td>
            </tr>`).join('')}
            ` : ''}
            <tr>
              <td style="padding:12px 16px;color:#6b7280;background-color:#f9fafb;border-bottom:${isLunas ? 'none' : '1px solid #e5e7eb'};">Total Biaya Trip</td>
              <td style="padding:12px 16px;color:#111827;font-weight:bold;text-align:right;border-bottom:${isLunas ? 'none' : '1px solid #e5e7eb'};">Rp ${Number(data.totalAmount).toLocaleString('id-ID')}</td>
            </tr>
            ${!isLunas ? `
            <tr>
              <td style="padding:12px 16px;color:#6b7280;background-color:#f9fafb;">DP Dibayarkan</td>
              <td style="padding:12px 16px;color:#059669;font-weight:600;text-align:right;">- Rp ${Number(data.amountPaid).toLocaleString('id-ID')}</td>
            </tr>` : ''}
          </table>
          
          ${tagihanBox}
        </td>
      </tr>
      
      <!-- Footer -->
      <tr>
        <td style="background-color:#f9fafb;padding:24px 32px;text-align:center;border-top:1px solid #f3f4f6;">
          <p style="color:#6b7280;font-size:13px;line-height:1.5;margin:0;">
            ${isLunas ? 'Jika ada pertanyaan, silakan hubungi admin Nejtrip melalui WhatsApp.' : 'Segera konfirmasikan ke admin via WhatsApp jika Anda sudah melakukan pelunasan.'}<br/>
            <strong>Tim Nejtrip</strong>
          </p>
        </td>
      </tr>
    </table>
    
    <p style="color:#9ca3af;font-size:12px;margin-top:24px;text-align:center;">&copy; ${new Date().getFullYear()} Nejtrip. All rights reserved.</p>
  </td></tr></table>
</body>
</html>`;
}

// ── Group Summary Email ─────────────────────────────────────────────────
function buildGroupSummaryEmailHTML({ registrant, groupMembers, trip, newStatus }) {
  const IDR = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
  const logoUrl = 'https://www.nejtrip.com/images/twotone.png';
  const isDP = newStatus.toLowerCase() === 'dp';
  const isLunas = newStatus.toLowerCase() === 'lunas';
  const headerColor = isLunas ? '#10b981' : '#f5921e';
  const title = isLunas ? 'Konfirmasi Pelunasan Grup' : 'Invoice Sisa Pembayaran Grup';
  const tripName = trip?.trip_name || 'Trip Nejtrip';
  const groupName = registrant.group_name ? ` — ${registrant.group_name}` : '';

  // Hitung total per anggota
  let grandTotalHarga = 0;
  let grandTotalDP = 0;
  let grandTotalSisa = 0;

  const rows = groupMembers.map(m => {
    const harga = Number(m.package_price || 0);
    const dp = Number(m.dp_amount || 0);
    const sisa = isLunas ? 0 : Math.max(0, harga - dp);
    grandTotalHarga += harga;
    grandTotalDP += dp;
    grandTotalSisa += sisa;
    return `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #f3f4f6;font-size:13px;color:#111827;">${m.full_name || '-'}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #f3f4f6;font-size:13px;text-align:right;color:#374151;">${IDR.format(harga)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #f3f4f6;font-size:13px;text-align:right;color:#16a34a;">${IDR.format(dp)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #f3f4f6;font-size:13px;text-align:right;font-weight:700;color:${isLunas ? '#16a34a' : '#f5921e'};">${IDR.format(sisa)}</td>
      </tr>`;
  }).join('');

  const isPelni = trip?.trip_type === 'Via Pelni';
  const bankName = isPelni ? 'Jago' : 'BRI';
  const accountName = isPelni ? 'Moch Robby Iskandar' : 'Fitra Baadilla';
  const accountNumber = isPelni ? '100418646434' : '4866-0102-3156-539';

  return `<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><title>${title}</title></head>
<body style="margin:0;padding:0;background-color:#f9fafb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;padding:40px 20px;"><tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff;border-radius:12px;box-shadow:0 4px 6px rgba(0,0,0,0.08);overflow:hidden;">
      
      <!-- Header -->
      <tr><td style="background:${headerColor};padding:28px 32px;text-align:center;">
        <img src="${logoUrl}" alt="Nejtrip Logo" style="display:block;margin:0 auto 12px;max-width:120px;height:40px;object-fit:contain;" />
        <h1 style="color:#fff;margin:0;font-size:20px;font-weight:700;">${title}</h1>
        <p style="color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:14px;">${tripName}${groupName}</p>
      </td></tr>

      <!-- Greeting -->
      <tr><td style="padding:28px 32px 16px;">
        <p style="margin:0 0 8px;font-size:14px;color:#374151;">Halo <strong>${registrant.full_name || 'Pendaftar'}</strong>,</p>
        <p style="margin:0;font-size:14px;color:#6b7280;">
          ${isLunas
            ? 'Berikut konfirmasi pelunasan untuk seluruh anggota grup Anda:'
            : 'Berikut ringkasan sisa pembayaran untuk seluruh anggota grup Anda. Mohon segera melakukan pembayaran sesuai sisa yang tercantum.'}
        </p>
      </td></tr>

      <!-- Tabel Anggota -->
      <tr><td style="padding:0 32px 24px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="border-radius:8px;overflow:hidden;border:1px solid #e5e7eb;">
          <thead>
            <tr style="background:#f9fafb;">
              <th style="padding:10px 12px;font-size:11px;font-weight:700;color:#6b7280;text-align:left;text-transform:uppercase;letter-spacing:.05em;">Nama</th>
              <th style="padding:10px 12px;font-size:11px;font-weight:700;color:#6b7280;text-align:right;text-transform:uppercase;letter-spacing:.05em;">Harga Paket</th>
              <th style="padding:10px 12px;font-size:11px;font-weight:700;color:#6b7280;text-align:right;text-transform:uppercase;letter-spacing:.05em;">Terbayar (DP)</th>
              <th style="padding:10px 12px;font-size:11px;font-weight:700;color:#6b7280;text-align:right;text-transform:uppercase;letter-spacing:.05em;">Sisa</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
          <!-- Total Row -->
          <tr style="background:#f9fafb;">
            <td style="padding:12px;font-size:13px;font-weight:700;color:#111827;">TOTAL (${groupMembers.length} Peserta)</td>
            <td style="padding:12px;font-size:13px;font-weight:700;text-align:right;color:#374151;">${IDR.format(grandTotalHarga)}</td>
            <td style="padding:12px;font-size:13px;font-weight:700;text-align:right;color:#16a34a;">${IDR.format(grandTotalDP)}</td>
            <td style="padding:12px;font-size:14px;font-weight:800;text-align:right;color:${isLunas ? '#16a34a' : '#f5921e'};">${IDR.format(grandTotalSisa)}</td>
          </tr>
        </table>
      </td></tr>

      ${!isLunas && grandTotalSisa > 0 ? `
      <!-- Info Pembayaran -->
      <tr><td style="padding:0 32px 28px;">
        <div style="background:#fff7ed;border:1.5px solid #fcd9a0;border-radius:10px;padding:16px 20px;">
          <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#92400e;">💳 Transfer Sisa ke Rekening:</p>
          <p style="margin:0;font-size:13px;color:#374151;">Bank <strong>${bankName}</strong> — a/n <strong>${accountName}</strong></p>
          <p style="margin:4px 0 0;font-size:16px;font-weight:800;color:#f5921e;letter-spacing:1px;">${accountNumber}</p>
          <p style="margin:8px 0 0;font-size:12px;color:#6b7280;">Nominal transfer: <strong>${IDR.format(grandTotalSisa)}</strong> (total sisa seluruh grup)</p>
        </div>
      </td></tr>` : ''}

      <!-- Footer -->
      <tr><td style="padding:20px 32px;border-top:1px solid #f3f4f6;text-align:center;">
        <p style="margin:0;font-size:13px;color:#6b7280;">Ada pertanyaan? Hubungi kami via WhatsApp.<br/><strong>Tim Nejtrip</strong></p>
      </td></tr>
    </table>
    <p style="color:#9ca3af;font-size:12px;margin-top:20px;text-align:center;">&copy; ${new Date().getFullYear()} Nejtrip. All rights reserved.</p>
  </td></tr></table>
</body>
</html>`;
}

async function sendGroupSummaryEmail({ registrant, groupMembers, trip, newStatus }) {
  if (EMAILJS_SERVICE_ID === 'SERVICE_ID_ANDA') return;
  if (!registrant.email) return;
  try {
    const html = buildGroupSummaryEmailHTML({ registrant, groupMembers, trip, newStatus });
    const isLunas = newStatus.toLowerCase() === 'lunas';
    const tripName = trip?.trip_name || 'Trip Nejtrip';
    const subject = isLunas
      ? `✅ Pelunasan Grup Terkonfirmasi — ${tripName}`
      : `📄 Ringkasan Sisa Pembayaran Grup — ${tripName}`;

    // Kirim ke pendaftar
    await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: { to_email: registrant.email, subject, html_content: html }
      }),
    });
    console.log(`Group summary email sent to ${registrant.email} (${groupMembers.length} anggota)`);

    // Copy ke admin
    await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: { to_email: 'nejtrip30@gmail.com', subject: `[COPY] ${subject}`, html_content: html }
      }),
    }).catch(e => console.warn('Copy ke admin gagal', e));
  } catch (err) {
    console.warn('sendGroupSummaryEmail failed:', err.message);
  }
}

async function sendInvoiceEmail(payload, type) {
  if (EMAILJS_SERVICE_ID === 'SERVICE_ID_ANDA') return;
  try {
    const html = buildInvoiceEmailHTML(payload, type);
    const subject = type === 'LUNAS' ? `✅ Tanda Terima Lunas — ${payload.tripName}` : `📄 Invoice Sisa Pembayaran — ${payload.tripName}`;
    
    // Kirim ke Peserta
    await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: {
          to_email: payload.participantEmail,
          subject: subject,
          html_content: html
        }
      }),
    });
    console.log(`Invoice ${type} sent to ${payload.participantEmail}`);

    // Kirim copy ke Admin
    await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: {
          to_email: 'nejtrip30@gmail.com',
          subject: `[COPY] ${subject} (${payload.participantName})`,
          html_content: html
        }
      }),
    }).catch(e => console.warn('Copy ke admin gagal', e));

  } catch (err) {
    console.warn(`Invoice ${type} failed:`, err.message);
  }
}

async function sendRefundCompletedEmail(participant, trip) {
  if (EMAILJS_SERVICE_ID === 'SERVICE_ID_ANDA') return;
  try {
    const tripName = trip ? trip.name || trip.trip_name : 'Trip Nejtrip';
    const IDR = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
    const dpVal = IDR.format(Number(participant.dp_amount) || 0);
    const refBank = participant.refund_bank || '-';
    const refAcc = participant.refund_account || '-';
    const refName = participant.refund_name || '-';

    const userHTML = `<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;padding:16px 10px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:720px;width:100%;background-color:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
        <tr>
          <td style="background:linear-gradient(135deg,#16a34a 0%,#15803d 100%);padding:20px 24px;">
            <span style="display:inline-block;background:rgba(255,255,255,0.2);color:#ffffff;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;text-transform:uppercase;">Refund Selesai</span>
            <h2 style="color:#ffffff;margin:8px 0 0;font-size:19px;font-weight:700;">Dana Refund Telah Ditransfer</h2>
          </td>
        </tr>
        <tr>
          <td style="padding:24px;">
            <p style="color:#0f172a;font-size:15px;margin:0 0 8px;">Halo <strong>${participant.full_name || ''}</strong>,</p>
            <p style="color:#475569;font-size:14px;line-height:1.6;margin:0 0 18px;">
              Dana pengembalian (refund) Anda untuk pesanan <strong>${participant.booking_ref || '-'}</strong> (Trip: <strong>${tripName}</strong>) telah berhasil ditransfer oleh tim keuangan Nejtrip:
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin-bottom:18px;">
              <tr>
                <td style="padding:10px 14px;color:#64748b;background:#f8fafc;border-bottom:1px solid #e2e8f0;width:36%;">Kode Booking</td>
                <td style="padding:10px 14px;color:#0f172a;font-weight:700;text-align:right;border-bottom:1px solid #e2e8f0;">${participant.booking_ref || '-'}</td>
              </tr>
              <tr>
                <td style="padding:10px 14px;color:#64748b;background:#f8fafc;border-bottom:1px solid #e2e8f0;">Total Nominal Refund</td>
                <td style="padding:10px 14px;color:#16a34a;font-weight:800;text-align:right;border-bottom:1px solid #e2e8f0;">${dpVal}</td>
              </tr>
              <tr>
                <td style="padding:10px 14px;color:#64748b;background:#f8fafc;">Rekening Tujuan</td>
                <td style="padding:10px 14px;color:#0f172a;font-weight:600;text-align:right;">${refBank} - ${refAcc} a.n ${refName}</td>
              </tr>
            </table>
            <p style="color:#64748b;font-size:13px;margin:0;">Terima kasih telah berkoordinasi dengan kami.<br/>Salam hangat,<br/><strong>Tim Nejtrip</strong></p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    // 1. Kirim email ke Peserta (jika ada email)
    if (participant.email && participant.email.trim()) {
      await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          template_params: {
            to_email: participant.email.trim(),
            subject: '💸 [NEJTRIP] Refund Dana Berhasil Ditransfer — ' + (participant.booking_ref || ''),
            html_content: userHTML
          }
        }),
      }).catch(e => console.warn('Gagal kirim email refund peserta:', e));
    }

    // 2. Kirim email konfirmasi ke Admin
    const adminHTML = `<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;padding:16px 10px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:720px;width:100%;background-color:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
        <tr>
          <td style="background:linear-gradient(135deg,#0f172a 0%,#16a34a 100%);padding:20px 24px;">
            <span style="display:inline-block;background:rgba(255,255,255,0.2);color:#ffffff;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;text-transform:uppercase;">Batal &amp; Refunded</span>
            <h2 style="color:#ffffff;margin:8px 0 0;font-size:19px;font-weight:700;">Refund Selesai — ${participant.full_name || '-'}</h2>
          </td>
        </tr>
        <tr>
          <td style="padding:24px;">
            <p style="color:#475569;font-size:14px;margin:0 0 16px;">Status pengajuan refund untuk pesanan <strong>${participant.booking_ref || '-'}</strong> telah ditandai selesai dan pembayaran di arus kas telah dibersihkan:</p>
            <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
              <tr>
                <td style="padding:10px 14px;color:#64748b;background:#f8fafc;border-bottom:1px solid #e2e8f0;width:36%;">Trip</td>
                <td style="padding:10px 14px;color:#0f172a;font-weight:600;text-align:right;border-bottom:1px solid #e2e8f0;">${tripName}</td>
              </tr>
              <tr>
                <td style="padding:10px 14px;color:#64748b;background:#f8fafc;border-bottom:1px solid #e2e8f0;">Pemesan</td>
                <td style="padding:10px 14px;color:#0f172a;font-weight:600;text-align:right;border-bottom:1px solid #e2e8f0;">${participant.full_name || '-'} (${participant.phone || '-'})</td>
              </tr>
              <tr>
                <td style="padding:10px 14px;color:#64748b;background:#f8fafc;border-bottom:1px solid #e2e8f0;">Nominal DP</td>
                <td style="padding:10px 14px;color:#16a34a;font-weight:800;text-align:right;border-bottom:1px solid #e2e8f0;">${dpVal}</td>
              </tr>
              <tr>
                <td style="padding:10px 14px;color:#64748b;background:#f8fafc;">Rekening Refund</td>
                <td style="padding:10px 14px;color:#0f172a;font-weight:600;text-align:right;">${refBank} - ${refAcc} a.n ${refName}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: {
          to_email: 'nejtrip30@gmail.com',
          subject: '✅ [REFUND SELESAI] ' + (participant.booking_ref || '-') + ' — ' + (participant.full_name || '') + ' (' + tripName + ')',
          html_content: adminHTML
        }
      }),
    }).catch(e => console.warn('Gagal kirim email refund admin:', e));

    console.log('Refund completed emails sent to both parties.');
  } catch (err) {
    console.warn('sendRefundCompletedEmail error:', err);
  }
}

const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    storageKey: 'nejtrip_session',
  },
  global: {
    headers: {
      'X-Client-Info': 'nejtrip-app/1.0',
    },
  },
}) : null;

/* Brand colours extracted from Nejtrip logo */
const BLUE   = '#1e9dbf';
const ORANGE = '#f5921e';

/* Responsive utilities */
const isMobile = () => typeof window !== 'undefined' && window.innerWidth < 768;
const isTablet = () => typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth < 1024;

/* ── Inline style constants ────────────────────────────────────── */
const S = {
  /* Loading splash */
  splash: {
    alignItems: 'center',
    background: '#f0f4f6',
    display: 'flex',
    justifyContent: 'center',
    minHeight: '100vh',
  },
  splashText: { color: '#9ca3af', fontSize: 14 },
};

/* ── App ───────────────────────────────────────────────────────── */
function App() {
  // Load activeKey from localStorage, default to 'dashboard'
  const [activeKey, setActiveKey] = useState(() => {
    const saved = localStorage.getItem('nejtrip_activeKey');
    const validKeys = navSections.flatMap(sec => sec.keys);
    return saved && validKeys.includes(saved) ? saved : 'dashboard';
  });
  const [records,     setRecords]     = useState({});
  const [loading,     setLoading]     = useState(false);
  const [message,     setMessage]     = useState('');
  const [toast,       setToast]       = useState(null);
  const [session,     setSession]     = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authMode,    setAuthMode]    = useState('sign-in');
  const [authForm,    setAuthForm]    = useState({ username: '', password: '' });
  const [query,       setQuery]       = useState('');
  const [editing,     setEditing]     = useState(null);
  const [form,        setForm]        = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode,   setModalMode]   = useState('add');
  const [userRole,    setUserRole]    = useState(null);
  const [userFullName, setUserFullName] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileForm, setProfileForm] = useState({ full_name: '', username: '', editMode: null });
  const [editingTrip, setEditingTrip] = useState(null); // For itinerary edit mode
  const [itineraryInitialTrip, setItineraryInitialTrip] = useState(null); // For direct itinerary creation
  const [expenseInitialTripId, setExpenseInitialTripId] = useState(null); // For direct expense creation per trip
  const [showTripModal, setShowTripModal] = useState(false);
  const [editingTripData, setEditingTripData] = useState(null);
  const [editingParticipantData, setEditingParticipantData] = useState(null);
  
  // Participant group form state
  const [showParticipantGroupForm, setShowParticipantGroupForm] = useState(false);
  const [participantFormTrip, setParticipantFormTrip] = useState(null);
  
  // Invoice facilities modal state
  const [facilitiesModal, setFacilitiesModal] = useState({
    isOpen: false,
    participant: null,
    groupMembers: [],
    trip: null,
    defaultFacilities: ''
  });
  
  // Confirm modal state
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    type: 'delete', // 'delete' or 'logout'
    title: '',
    message: '',
    itemLabel: '',
    onConfirm: null,
  });

  // Chat preview modal state
  const [chatPreviewModal, setChatPreviewModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    whatsappLink: null,
  });
  
  // Mobile responsive states
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try { return localStorage.getItem('nejtrip_sidebar_collapsed') === '1'; } catch { return false; }
  });
  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed(prev => {
      const next = !prev;
      try { localStorage.setItem('nejtrip_sidebar_collapsed', next ? '1' : '0'); } catch {}
      return next;
    });
  };

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setSidebarOpen(false); // Close sidebar when switching to desktop
        document.body.classList.remove('sidebar-open');
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handle body class for sidebar
  useEffect(() => {
    if (isMobile && sidebarOpen) {
      document.body.classList.add('sidebar-open');
    } else {
      document.body.classList.remove('sidebar-open');
    }
    
    return () => document.body.classList.remove('sidebar-open');
  }, [isMobile, sidebarOpen]);

  const active      = tables.find(t => t.key === activeKey) || tables[0];
  const currentRows = records[activeKey] || [];

  const stats = useMemo(() => buildStats(records), [records]);

  const relationOptions = useMemo(() => (
    tables.reduce((acc, table) => {
      acc[table.key] = (records[table.key] || []).map(row => ({
        id: row.id, label: formatRowLabel(table.key, row),
      }));
      return acc;
    }, {})
  ), [records]);

  const filteredRows = useMemo(() => {
    if (!active?.columns?.length || !query.trim()) return currentRows;
    const needle = query.toLowerCase();
    return currentRows.filter(row =>
      active.columns.some(col =>
        String(displayValue(col, row[col.name], relationOptions, row)).toLowerCase().includes(needle)
      )
    );
  }, [active, currentRows, query, relationOptions]);

  useEffect(() => {
    if (activeKey === 'participants_edit') {
      setSidebarOpen(false);
      return;
    }
    if (!active) return;
    setEditing(null);
    setForm(defaultForm(active));
    setQuery('');
    setIsModalOpen(false); // Close modal when switching menu
    setSidebarOpen(false); // Close mobile sidebar when switching menu
  }, [activeKey]);

  // Save activeKey to localStorage whenever it changes
  useEffect(() => {
    if (!['participants_edit', 'participants_form', 'trips_form'].includes(activeKey)) {
      localStorage.setItem('nejtrip_activeKey', activeKey);
    }
  }, [activeKey]);

  // Warn user on browser reload/close when a form or modal is open
  const isFormActive = ['trips_form', 'participants_form', 'participants_edit'].includes(activeKey) || isModalOpen;

  useEffect(() => {
    if (!isFormActive) return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isFormActive]);

  const confirmLeaveForm = (onProceed) => {
    if (!isFormActive) {
      onProceed();
      return;
    }
    setConfirmModal({
      isOpen: true,
      type: 'warning',
      title: 'Tinggalkan Form?',
      message: 'Perubahan yang sedang Anda isi belum disimpan. Yakin ingin kembali dan membuang perubahan?',
      confirmText: 'Tinggalkan',
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        onProceed();
      },
    });
  };

  useEffect(() => {
    if (!supabase) { setAuthChecked(true); return; }

    // Listen for auth state changes (handles restore on refresh automatically)
    const { data: listener } = supabase.auth.onAuthStateChange((event, s) => {
      console.log('Auth state change event:', event, 'has session:', !!s);

      if (event === 'SIGNED_OUT') {
        localStorage.removeItem('nejtrip_activeKey');
        setActiveKey('dashboard');
        setRecords({});
        setUserRole(null);
        setUserFullName(null);
        setConfirmModal({ isOpen: false, type: 'delete', title: '', message: '', itemLabel: '', onConfirm: null });
        setShowProfileModal(false);
        setShowPasswordModal(false);
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setProfileForm({ full_name: '', username: '', editMode: null });
        setSession(null);
        setAuthChecked(true);
      } else if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') && s) {
        if (event === 'SIGNED_IN') {
          localStorage.setItem('nejtrip_activeKey', 'dashboard');
          setActiveKey('dashboard');
        }
        setSession(s);
        loadUserRole(s);
        loadAll(s);
        setAuthChecked(true);
      } else if (event === 'INITIAL_SESSION' && !s) {
        // No session on initial load
        setAuthChecked(true);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  function openCreateModal(tripId) {
    setModalMode('add');
    setEditing(null);
    
    // For participants, show ParticipantGroupForm
    if (active.key === 'participants') {
      const targetTrip = tripId
        ? (records.trips || []).find(t => t.id === tripId)
        : (records.trips || [])[0];
      setParticipantFormTrip(targetTrip || null);
      setActiveKey('participants_form');
      return;
    }
    
    // For expenses, open modal directly (no type selection modal)
    if (active.key === 'expenses') {
      setIsModalOpen(true);
      return;
    }

    // For trips, use the new cascading TripFormView
    if (active.key === 'trips') {
      setEditingTripData(null);
      setActiveKey('trips_form');
      return;
    }
    
    const newForm = defaultForm(active);
    if (active.key === 'itineraries') {
      newForm.trip_id = '';
    }
    setForm(newForm);
    setIsModalOpen(true);
  }
  
  function closeModal() {
    setIsModalOpen(false);
    setEditing(null);
    setForm(defaultForm(active));
  }

  async function loadAll(activeSession = session) {
    if (!supabase || !activeSession) return;
    setLoading(true); setMessage('');
    try {
      const result = {};
      for (const table of tables) {
        if (table.key === 'dashboard') { result[table.key] = []; continue; }
        if (table.key === 'users') {
          // Load users from user_roles
          const { data: rolesData, error: rolesError } = await supabase.from('user_roles').select('*').order('created_at', { ascending: false });
          if (rolesError) {
            console.warn(`Tabel "user_roles" tidak ditemukan:`, rolesError.message);
            result[table.key] = [];
          } else {
            // For now, just show role and user_id - email will need to be fetched from auth separately
            result[table.key] = (rolesData || []).map((r, idx) => ({
              id: r.user_id,
              email: `User ${idx + 1}`,
              role: r.role,
              created_at: r.created_at
            }));
          }
          continue;
        }
        const { data, error } = await supabase.from(table.key).select('*').order('created_at', { ascending: false });
        if (error) {
          console.warn(`Tabel "${table.key}" tidak ditemukan:`, error.message);
          result[table.key] = [];
          continue;
        }
        result[table.key] = data || [];
      }
      // Load user roles
      const { data: rolesData } = await supabase.from('user_roles').select('role').eq('user_id', activeSession.user.id);
      if (rolesData && rolesData.length > 0) {
        result.user_roles = rolesData;
        setUserRole(rolesData[0].role);
      }
      setRecords(result);
    } catch (e) {
      showToast('error', 'Gagal Memuat Data', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadUserRole(activeSession = session) {
    if (!supabase || !activeSession) return;
    try {
      const { data: rolesData, error: roleError } = await supabase.from('user_roles').select('role, full_name').eq('user_id', activeSession.user.id).single();
      
      if (roleError) {
        console.warn('Error loading user role:', roleError.message);
        // Set default role if user_roles record doesn't exist
        setUserRole('admin');
        setUserFullName(emailToUsername(activeSession.user.email));
        return;
      }
      
      if (rolesData) {
        setUserRole(rolesData.role);
        setUserFullName(rolesData.full_name || emailToUsername(activeSession.user.email));
        setProfileForm({ full_name: rolesData.full_name || '', username: emailToUsername(activeSession.user.email), editMode: null });
      } else {
        // No data returned, set default
        setUserRole('admin');
        setUserFullName(emailToUsername(activeSession.user.email));
      }
    } catch (e) {
      console.warn('User roles error:', e.message);
      // Set default role on error instead of null
      setUserRole('admin');
      setUserFullName(emailToUsername(activeSession.user.email));
    }
  }

  async function assignRoleToUser(email, role) {
    if (!supabase || !session || userRole !== 'owner') {
      setMessage('Hanya owner yang bisa mengatur role.');
      return;
    }
    setLoading(true); setMessage('');
    try {
      setMessage('Untuk assign role, user harus sudah terdaftar. Mintalah admin untuk masukkan email + password user di database Authentication terlebih dahulu, kemudian gunakan "Kelola Role" untuk assign role.');
    } catch (e) {
      setMessage(`Gagal mengatur role: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function changePassword(event) {
    if (event) event.preventDefault();
    if (!supabase || !session) return;
    const { currentPassword, newPassword, confirmPassword } = passwordForm;
    
    if (newPassword !== confirmPassword) {
      showToast('error', 'Password Tidak Sesuai', 'Password baru tidak cocok dengan konfirmasi.');
      return;
    }
    if (newPassword.length < 1) {
      showToast('error', 'Password Kosong', 'Masukkan password baru.');
      return;
    }

    setLoading(true);
    try {
      // Update password - Supabase allows updating password if user is authenticated
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) throw updateError;

      showToast('success', 'Password Berhasil Diubah', 'Password Anda telah berhasil diubah.');
      setShowProfileModal(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (e) {
      showToast('error', 'Gagal Mengubah Password', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!supabase) { showToast('error', 'Konfigurasi Error', 'Isi env Supabase di .env.local.'); return; }
    if (!session)  { showToast('error', 'Auth Error', 'Masuk terlebih dahulu.'); return; }

    const targetSection = activeKey === 'participants_edit'
      ? (tables.find(t => t.key === 'participants') || active)
      : active;
    const editTarget = activeKey === 'participants_edit' ? editingParticipantData : editing;
    const payload = normalizePayload(targetSection, form);
    setLoading(true); setMessage('');
    try {
      let currentPayload = { ...payload };
      let data, error;
      for (let attempt = 0; attempt < 5; attempt++) {
        const req = editTarget
          ? supabase.from(targetSection.key).update(currentPayload).eq('id', editTarget.id).select().single()
          : supabase.from(targetSection.key).insert(currentPayload).select().single();
        ({ data, error } = await req);
        if (!error) break;
        const msg = String(error.message || '');
        const match = msg.match(/Could not find the '([^']+)' column/i) || msg.match(/column "([^"]+)" of relation/i);
        if (match && match[1] && Object.prototype.hasOwnProperty.call(currentPayload, match[1])) {
          console.warn(`Kolom ${match[1]} belum ada di tabel ${targetSection.key}, skip kolom tersebut.`);
          delete currentPayload[match[1]];
          continue;
        }
        break;
      }
      if (error) throw error;

      console.log('Saved:', { activeKey: targetSection.key, participantStatus: form.participant_status, packagePrice: form.package_price });

      // Handle payment creation/update for participants
      if (targetSection.key === 'participants') {
        const ps = String(form.participant_status || '').toLowerCase().trim();
        console.log('Participant status value:', ps);
        
        // Get existing payments for this participant
        const { data: existing } = await supabase.from('payments').select('*').eq('participant_id', data.id);
        console.log('Existing payments:', existing?.length || 0);
        
        // If status is Isi formulir, Batal, or Batal & Refunded, delete any existing payments
        if (ps === 'isi formulir' || ps === 'batal' || ps === 'batal & refunded' || !ps || ps === '') {
          if (existing?.length > 0) {
            // Delete all payments for this participant
            await supabase.from('payments').delete().eq('participant_id', data.id);
            console.log('Deleted payments - participant changed to unpaid/cancelled status');
          }
        }
        // Create/update payment if status is DP or Lunas
        else if (ps === 'lunas' || ps === 'dp') {
          console.log('Creating/updating payment for status:', ps);
          
          const basePackagePrice = Number(form.package_price || 0);
          
          let addCharges = form.additional_charges;
          if (typeof addCharges === 'string') {
            try { addCharges = JSON.parse(addCharges); } catch (e) { addCharges = []; }
          }
          if (!Array.isArray(addCharges)) addCharges = [];
          
          const addTotal = addCharges.reduce((sum, c) => sum + Number(c.amount || 0), 0);
          const grandTotal = basePackagePrice + addTotal;
          console.log('Grand total calc:', { basePackagePrice, addTotal, grandTotal });
          
          if (grandTotal > 0) {
            const isDeposit = ps === 'dp';
            let amount;
            
            if (isDeposit && form.dp_amount) {
              // Use manual DP amount if provided
              amount = Number(form.dp_amount);
            } else if (isDeposit) {
              // Default to 50% if no manual amount (backward compatibility)
              amount = grandTotal / 2;
            } else {
              // Lunas - full amount
              amount = grandTotal;
            }
            
            const payment_type = isDeposit ? 'DP' : 'Lunas';
            
            console.log('Payment calc:', { isDeposit, amount, payment_type });
            
            if (existing?.length > 0) {
              // Update existing
              await supabase.from('payments').update({ amount, payment_type }).eq('id', existing[0].id);
              console.log('Updated payment');
            } else {
              // Create new
              const pp = { 
                participant_id: data.id, 
                payment_type, 
                amount, 
                payment_method: null, 
                payment_date: new Date().toISOString().split('T')[0], 
                proof_url: null 
              };
              await supabase.from('payments').insert(pp);
              console.log('Created payment:', pp);
            }
            
            // >>> INVOICE EMAIL LOGIC <<<
            if (data.email) {
              try {
                const trip = (records.trips || []).find(t => t.id === data.trip_id);
                const tripName = trip ? trip.trip_name : 'Trip Nejtrip';
                const remaining = grandTotal - Number(amount);
                const payload = {
                  participantEmail: data.email,
                  participantName: data.full_name,
                  tripName: tripName,
                  startDate: trip ? trip.start_date : null,
                  amountPaid: amount,
                  remainingAmount: remaining > 0 ? remaining : 0,
                  totalAmount: grandTotal,
                  basePackagePrice: basePackagePrice,
                  additionalCharges: addCharges,
                  transport: trip ? trip.trip_type : null
                };
                
                // Only send individual email if the status ACTUALLY changed AND it's not a group registrant
                // (Group registrants will get the summary email instead)
                const oldStatus = editTarget ? String(editTarget.participant_status || '').toLowerCase().trim() : '';
                if (oldStatus !== ps && !(data.group_id && data.email)) {
                  if (ps === 'dp') {
                    sendInvoiceEmail(payload, 'SISA');
                  } else if (ps === 'lunas') {
                    sendInvoiceEmail(payload, 'LUNAS');
                  }
                }
              } catch (err) {
                console.warn('Gagal kirim email invoice otomatis', err);
              }
            }
          } else {
            console.log('No package price, skipping payment creation');
          }
        }

        // ── Sinkronisasi Status Grup ──────────────────────────────────────
        // Jika peserta adalah pendaftar grup (punya email & group_id) dan status berubah,
        // update semua anggota grup & kirim email ringkasan ke pendaftar
        const oldStatus = editTarget ? String(editTarget.participant_status || '').toLowerCase().trim() : '';
        const statusChanged = oldStatus !== ps;

        if (data.group_id && data.email && statusChanged && (ps === 'dp' || ps === 'lunas' || ps === 'isi formulir')) {
          try {
            // Ambil semua anggota grup (termasuk pendaftar untuk email)
            const { data: allGroupMembers } = await supabase
              .from('participants')
              .select('*')
              .eq('group_id', data.group_id);

            const otherMembers = (allGroupMembers || []).filter(m => m.id !== data.id);

            if (otherMembers.length > 0) {
              // Update status semua anggota lain
              await supabase
                .from('participants')
                .update({ participant_status: form.participant_status })
                .eq('group_id', data.group_id)
                .neq('id', data.id);

              // Update/buat payment untuk setiap anggota lain
              for (const member of otherMembers) {
                const memberPrice = Number(member.package_price || 0);
                if (ps === 'isi formulir') {
                  // Hapus payment jika status kembali ke formulir
                  await supabase.from('payments').delete().eq('participant_id', member.id);
                } else if (memberPrice > 0) {
                  const isDeposit = ps === 'dp';
                  const memberDp = Number(member.dp_amount || 0);
                  const amount = isDeposit
                    ? (memberDp > 0 ? memberDp : memberPrice / 2)
                    : memberPrice;
                  const payment_type = isDeposit ? 'DP' : 'Lunas';

                  const { data: existingMemberPayment } = await supabase
                    .from('payments').select('id').eq('participant_id', member.id);

                  if (existingMemberPayment?.length > 0) {
                    await supabase.from('payments')
                      .update({ amount, payment_type })
                      .eq('id', existingMemberPayment[0].id);
                  } else {
                    await supabase.from('payments').insert({
                      participant_id: member.id,
                      payment_type,
                      amount,
                      payment_method: null,
                      payment_date: new Date().toISOString().split('T')[0],
                      proof_url: null
                    });
                  }
                }
              }

              console.log(`Synced ${otherMembers.length} group members to status: ${ps}`);
            }

            // Kirim satu email ringkasan grup ke pendaftar (jika DP atau Lunas)
            if (ps === 'dp' || ps === 'lunas') {
              const trip = (records.trips || []).find(t => t.id === data.trip_id);
              // Gabungkan pendaftar + anggota (dengan data terbaru)
              const updatedMembers = (allGroupMembers || []).map(m =>
                m.id === data.id ? { ...m, participant_status: form.participant_status } : { ...m, participant_status: form.participant_status }
              );
              sendGroupSummaryEmail({
                registrant: { ...data },
                groupMembers: updatedMembers,
                trip,
                newStatus: form.participant_status
              });
            }
          } catch (groupErr) {
            console.warn('Gagal sinkronisasi grup:', groupErr.message);
          }
        }
      }
      
      // Handle expense creation/update for employee_earnings
      if (active.key === 'employee_earnings') {
        console.log('Syncing employee_earnings to expenses...');
        
        const employee = (records.employees || []).find(e => e.id === data.employee_id);
        const employeeName = employee?.full_name || 'Unknown';
        
        // Check if expense already exists for this earning record
        const { data: existingExpenses } = await supabase
          .from('expenses')
          .select('*')
          .eq('expense_type', 'Operasional')
          .eq('operational_category', 'Gaji')
          .eq('employee_id', data.employee_id)
          .like('notes', `%Periode: ${data.period_month}%`);
        
        // Calculate total from employee_earnings (salary + bonus)
        const salaryAmount = Number(data.salary_amount || 0);
        const bonusAmount = Number(data.bonus_amount || 0);
        const totalAmount = salaryAmount + bonusAmount;
        
        if (totalAmount > 0) {
          const expensePayload = {
            trip_id: null,
            expense_type: 'Operasional',
            operational_category: 'Gaji',
            employee_id: data.employee_id,
            vendor_id: null,
            expense_category: 'Gaji Karyawan',
            amount: totalAmount,
            expense_date: data.payment_date || new Date().toISOString().split('T')[0],
            notes: `Gaji & Bonus: ${employeeName} - Periode: ${data.period_month}`,
          };
          
          if (existingExpenses && existingExpenses.length > 0) {
            // Update existing expense
            await supabase.from('expenses').update(expensePayload).eq('id', existingExpenses[0].id);
            console.log('Updated expense for employee_earnings');
          } else {
            // Create new expense
            await supabase.from('expenses').insert(expensePayload);
            console.log('Created expense for employee_earnings');
          }
        }
      }

      // Reload affected tables
      if (active.key === 'participants') {
        console.log('Reloading participants and payments...');
        const { data: participants, error: pErr } = await supabase.from('participants').select('*').order('created_at', { ascending: false });
        const { data: payments, error: payErr } = await supabase.from('payments').select('*').order('created_at', { ascending: false });
        
        console.log('Reloaded - participants:', participants?.length, 'payments:', payments?.length, 'payment values:', payments?.map(p => ({ id: p.id, amount: p.amount })));
        
        setRecords(prev => ({
          ...prev,
          participants: participants || [],
          payments: payments || []
        }));
      } else if (active.key === 'employee_earnings') {
        // Reload both employee_earnings and expenses
        console.log('Reloading employee_earnings and expenses...');
        const { data: earnings, error: earningsErr } = await supabase.from('employee_earnings').select('*').order('created_at', { ascending: false });
        const { data: expenses, error: expensesErr } = await supabase.from('expenses').select('*').order('created_at', { ascending: false });
        
        setRecords(prev => ({
          ...prev,
          employee_earnings: earnings || [],
          expenses: expenses || []
        }));
      } else {
        // For all other tables, reload the affected table
        const { data: updatedTable, error: tableError } = await supabase.from(targetSection.key).select('*').order('created_at', { ascending: false });
        if (!tableError) {
          setRecords(prev => ({
            ...prev,
            [targetSection.key]: updatedTable || []
          }));
        }
      }

      if (activeKey === 'participants_edit') {
        setEditingParticipantData(null);
        setActiveKey('participants');
      } else {
        closeModal();
      }
      showToast('success', editTarget ? 'Data Diperbarui' : 'Data Ditambahkan', editTarget ? 'Data berhasil diperbarui.' : 'Data berhasil ditambahkan.');
    } catch (e) {
      console.error('Error:', e);
      showToast('error', 'Gagal Menyimpan', e.message);
    } finally {
      setLoading(false);
    }
  }

  // Handler for ParticipantGroupForm submission
  async function handleParticipantGroupSubmit(data) {
    if (!supabase) { showToast('error', 'Konfigurasi Error', 'Isi env Supabase di .env.local.'); return; }
    if (!session)  { showToast('error', 'Auth Error', 'Masuk terlebih dahulu.'); return; }

    setLoading(true);
    try {
      // Generate booking reference
      const trip = (records.trips || []).find(t => t.id === data.trip_id);
      const tripType = trip?.trip_type || '';
      const tripPrefix = tripType === 'Via Pelni' ? 'PEL' : 
                         tripType === 'Via Fastboat' ? 'FAST' : 
                         trip?.trip_category === 'Private Trip' ? 'PRV' : 'OT';

      const { count } = await supabase.from('participants').select('*', { count: 'exact', head: true });
      const seq = ((count || 0) + 1).toString().padStart(4, '0');
      const firstPhone = data.participants[0]?.phone || '0000';
      const phoneDigits = firstPhone.replace(/\D/g, '').slice(-4).padStart(4, '0');
      const newBookingRef = `NEJ-${tripPrefix}-${seq}${phoneDigits}`;

      // Hanya kirim field yang ada di schema database (whitelist eksplisit)
      const { data: insertedParticipants, error: insertError } = await supabase
        .from('participants')
        .insert(data.participants.map(({ is_registrant, ...p }) => ({
          trip_id: data.trip_id,
          booking_ref: newBookingRef,
          full_name:          p.full_name || null,
          id_number:          p.id_number || null,
          phone:              p.phone || null,
          email:              p.email || null,
          city:               p.city || null,
          jenis_kelamin:      p.jenis_kelamin || null,
          alergi_makanan:     p.alergi_makanan || null,
          package_price:      p.package_price || 0,
          participant_status: p.participant_status || 'Isi formulir',
          dp_amount:          p.dp_amount || null,
          payment_deadline:   p.payment_deadline || null,
          meeting_point:      p.meeting_point || null,
          group_id:           p.group_id || null,
          group_name:         p.group_name || null,
          wa_group_joined:    p.wa_group_joined || false,
          additional_charges: p.additional_charges || [],
        })))
        .select();

      if (insertError) throw insertError;

      console.log(`Inserted ${insertedParticipants.length} participants`);

      // Create payments for each participant based on their status
      for (const participant of insertedParticipants) {
        const ps = String(participant.participant_status || '').toLowerCase().trim();
        
        if (ps === 'lunas' || ps === 'dp') {
          const packagePrice = Number(participant.package_price || 0);
          
          if (packagePrice > 0) {
            const isDeposit = ps === 'dp';
            let amount;
            
            if (isDeposit && participant.dp_amount) {
              amount = Number(participant.dp_amount);
            } else if (isDeposit) {
              amount = packagePrice / 2;
            } else {
              amount = packagePrice;
            }
            
            const payment_type = isDeposit ? 'DP' : 'Lunas';
            
            await supabase.from('payments').insert({
              participant_id: participant.id,
              payment_type,
              amount,
              payment_method: null,
              payment_date: new Date().toISOString().split('T')[0],
              proof_url: null
            });
          }
        }
      }

      // Reload participants and payments
      const { data: participants } = await supabase.from('participants').select('*').order('created_at', { ascending: false });
      const { data: payments } = await supabase.from('payments').select('*').order('created_at', { ascending: false });
      
      setRecords(prev => ({
        ...prev,
        participants: participants || [],
        payments: payments || []
      }));

      setActiveKey('participants');
      setParticipantFormTrip(null);
      
      const successMsg = data.is_group 
        ? `${insertedParticipants.length} peserta berhasil ditambahkan ke group "${data.group_name || 'Tanpa Nama'}"` 
        : 'Peserta berhasil ditambahkan';
      
      showToast('success', 'Peserta Ditambahkan', successMsg);

      // ── Kirim email notifikasi ke admin & pendaftar saja (fire-and-forget) ──
      // Untuk GRUP: email hanya dikirim ke perwakilan/pendaftar (peserta pertama yg punya email)
      // Peserta lain dalam grup TIDAK menerima email terpisah
      const firstParticipant = insertedParticipants[0];
      if (firstParticipant) {
        const basePriceTotal = insertedParticipants.reduce((sum, p) => sum + Number(p.package_price || 0), 0);
        let allAddCharges = [];
        insertedParticipants.forEach(p => {
          if (Array.isArray(p.additional_charges)) {
            p.additional_charges.forEach(c => {
              allAddCharges.push({
                description: (insertedParticipants.length > 1 ? `[${p.full_name}] ` : '') + (c.description || 'Tambahan'),
                amount: c.amount
              });
            });
          }
        });
        const addChargesTotal = allAddCharges.reduce((sum, c) => sum + Number(c.amount || 0), 0);
        const totalPrice = basePriceTotal + addChargesTotal;
        // DP total = dp_amount peserta pertama (pendaftar) × jumlah peserta
        const dpAmount = Number(firstParticipant.dp_amount || 0) * insertedParticipants.length;
        
        const bookingRef = firstParticipant.booking_ref || `NEJ-${firstParticipant.id.slice(0, 8).toUpperCase()}`;

        // Email tujuan: gunakan registrant_email dari data.registrant_email (dari form grup),
        // atau fallback ke email peserta pertama (untuk booking solo)
        const registrantEmail = data.registrant_email || firstParticipant.email || null;

        sendEmailNotification({
          participantEmail: registrantEmail,
          participantName:  firstParticipant.full_name,
          phone:            firstParticipant.phone || '',
          tripName:         trip ? trip.trip_name : '-',
          startDate:        trip ? trip.start_date : null,
          endDate:          trip ? trip.end_date   : null,
          packageName:      firstParticipant.meeting_point || '-',
          meetingPoint:     firstParticipant.meeting_point || '-',
          totalPersons:     insertedParticipants.length,
          totalPrice,
          basePackagePrice: basePriceTotal,
          additionalCharges: allAddCharges,
          dpAmount:         dpAmount,
          bookingRef,
          transport:        trip ? trip.trip_type : null,
          persons:          insertedParticipants.map(p => ({ full_name: p.full_name, phone: p.phone || '' })),
          source:           'admin',
        });
      }
    } catch (e) {
      console.error('Error saving participants:', e);
      showToast('error', 'Gagal Menyimpan', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(row) {
    if (!supabase || !session) return;
    
    // Show confirm modal
    setConfirmModal({
      isOpen: true,
      type: 'delete',
      title: 'Hapus Data?',
      message: `Anda akan menghapus ${formatRowLabel(active.key, row)}. Tindakan ini tidak dapat dibatalkan.`,
      itemLabel: formatRowLabel(active.key, row),
      onConfirm: async () => {
        setLoading(true);
        try {
          // Delete related expense if deleting employee_earnings
          if (active.key === 'employee_earnings') {
            await supabase
              .from('expenses')
              .delete()
              .eq('expense_type', 'Operasional')
              .eq('operational_category', 'Gaji')
              .eq('employee_id', row.employee_id)
              .like('notes', `%Periode: ${row.period_month}%`);
            console.log('Deleted related expense for employee_earnings');
          }
          
          const { error } = await supabase.from(active.key).delete().eq('id', row.id);
          if (error) throw error;
          
          // Update records state immediately - remove the deleted item
          setRecords(prev => ({
            ...prev,
            [active.key]: (prev[active.key] || []).filter(r => r.id !== row.id)
          }));
          
          // Reload expenses if we deleted employee_earnings
          if (active.key === 'employee_earnings') {
            const { data: expenses } = await supabase.from('expenses').select('*').order('created_at', { ascending: false });
            setRecords(prev => ({
              ...prev,
              expenses: expenses || []
            }));
          }
          
          showToast('success', 'Data Dihapus', 'Data berhasil dihapus.');
        } catch (e) {
          showToast('error', 'Gagal Menghapus', e.message);
        } finally {
          setLoading(false);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        }
      },
    });
  }

  async function handleDeleteMany(ids) {
    if (!supabase || !session || ids.length === 0) return;
    setLoading(true);
    try {
      const { error } = await supabase.from('participants').delete().in('id', ids);
      if (error) throw error;
      setRecords(prev => ({
        ...prev,
        participants: (prev.participants || []).filter(r => !ids.includes(r.id))
      }));
      showToast('success', 'Data Dihapus', `${ids.length} peserta berhasil dihapus.`);
    } catch (e) {
      showToast('error', 'Gagal Menghapus', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleBulkUpdateExpenses(updatedExpenses, newExpenses = [], deletedIds = []) {
    if (!supabase || !session) return false;
    setLoading(true);
    try {
      // Delete expenses that were removed
      if (deletedIds.length > 0) {
        const { error: deleteError } = await supabase
          .from('expenses')
          .delete()
          .in('id', deletedIds);
        
        if (deleteError) throw deleteError;
      }
      
      // Insert new expenses
      if (newExpenses.length > 0) {
        const { error: insertError } = await supabase
          .from('expenses')
          .insert(newExpenses);
        
        if (insertError) throw insertError;
      }
      
      // Update existing expenses
      for (const expense of updatedExpenses) {
        const { id, ...payload } = expense;
        const { error } = await supabase
          .from('expenses')
          .update(payload)
          .eq('id', id);
        
        if (error) throw error;
      }
      
      // Reload expenses
      const { data: expenses } = await supabase.from('expenses').select('*').order('created_at', { ascending: false });
      setRecords(prev => ({
        ...prev,
        expenses: expenses || []
      }));
      
      const totalChanges = updatedExpenses.length + newExpenses.length + deletedIds.length;
      showToast('success', 'Data Diperbarui', `${totalChanges} perubahan berhasil disimpan.`);
      return true;
    } catch (e) {
      console.error('Bulk update error:', e);
      showToast('error', 'Gagal Memperbarui', e.message);
      return false;
    } finally {
      setLoading(false);
    }
  }

  function startEdit(row) {
    // For trips, use the new cascading TripModal
    if (active.key === 'trips') {
      setEditingTripData(row);
      setActiveKey('trips_form');
      return;
    }
    if (active.key === 'participants') {
      setEditingParticipantData(row);
      setForm(active.columns.reduce((acc, col) => ({ ...acc, [col.name]: inputValue(col, row[col.name]) }), {}));
      setActiveKey('participants_edit');
      return;
    }
    setEditing(row);
    setModalMode('edit');
    setForm(active.columns.reduce((acc, col) => ({ ...acc, [col.name]: inputValue(col, row[col.name]) }), {}));
    setIsModalOpen(true);
  }

  async function handleTripSubmit(payload) {
    if (!supabase || !session) return;
    setLoading(true);
    try {
      const saveTrip = async (body) => {
        const req = editingTripData
          ? supabase.from('trips').update(body).eq('id', editingTripData.id).select().single()
          : supabase.from('trips').insert(body).select().single();
        return await req;
      };

      let { data, error } = await saveTrip(payload);
      let promoColMissing = false;
      if (error && (error.code === '42703' || String(error.message || '').includes('promo_rules'))) {
        promoColMissing = true;
        const { promo_rules, ...fallbackPayload } = payload;
        ({ data, error } = await saveTrip(fallbackPayload));
      }
      if (error) throw error;
      setRecords(prev => ({
        ...prev,
        trips: editingTripData
          ? prev.trips.map(t => t.id === editingTripData.id ? data : t)
          : [data, ...(prev.trips || [])]
      }));
      setActiveKey('trips');
      setEditingTripData(null);
      if (promoColMissing && payload.promo_rules) {
        showToast('warning', 'Trip Tersimpan (Kolom Promo Belum Ada)',
          'Trip tersimpan, namun kolom promo_rules belum dibuat di Supabase.');
      } else {
        showToast('success', editingTripData ? 'Trip Diperbarui' : 'Trip Ditambahkan',
          `${payload.trip_name} berhasil ${editingTripData ? 'diperbarui' : 'ditambahkan'}.`);
      }
    } catch (e) {
      showToast('error', 'Gagal Menyimpan', e.message);
    } finally {
      setLoading(false);
    }
  }

  const showToast = (type, title, message = '') => {
    setToast({ type, title, message, duration: 3000, position: 'bottom-right' });
  };

  async function handleGenerateInvoiceWithFacilities(customFacilities, customAddOns = null) {
    const { participant, groupMembers, trip } = facilitiesModal;
    
    try {
      setLoading(true);

      let effectiveParticipant = participant;
      let effectiveGroupMembers = groupMembers;

      if (Array.isArray(customAddOns)) {
        const isMetaFallback = (c) => {
          const label = c?.description || c?.name || '';
          return Number(c?.amount || 0) === 0 && (label.startsWith('Nomer Fins:') || label.startsWith('Keberangkatan:') || label.startsWith('Kepulangan '));
        };
        const getMeta = (p) => {
          let raw = p?.additional_charges || [];
          if (typeof raw === 'string') {
            try { raw = JSON.parse(raw); } catch { raw = []; }
          }
          return Array.isArray(raw) ? raw.filter(isMetaFallback) : [];
        };

        if (participant.group_id && groupMembers.length > 1) {
          const mergedMain = [...getMeta(groupMembers[0]), ...customAddOns];
          effectiveGroupMembers = groupMembers.map((m, idx) => (
            idx === 0 ? { ...m, additional_charges: mergedMain } : { ...m, additional_charges: getMeta(m) }
          ));
          await supabase.from('participants').update({ additional_charges: mergedMain }).eq('id', groupMembers[0].id);
          for (const m of groupMembers.slice(1)) {
            await supabase.from('participants').update({ additional_charges: getMeta(m) }).eq('id', m.id);
          }
        } else {
          const merged = [...getMeta(participant), ...customAddOns];
          effectiveParticipant = { ...participant, additional_charges: merged };
          await supabase.from('participants').update({ additional_charges: merged }).eq('id', participant.id);
        }
      }
      
      // Import invoice functions
      const { generateInvoiceHTML, generateGroupInvoiceHTML } = await import('./utils.js');
      
      // Generate invoice number from date
      const today = new Date();
      const invoiceNumber = `${String(today.getDate()).padStart(2, '0')}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getFullYear()).slice(-2)}`;
      
      // Load logo SVG from public folder and convert to base64 data URL
      const logoResponse = await fetch('/logo-white.svg');
      const logoBlob = await logoResponse.blob();
      const logoBase64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(logoBlob);
      });
      
      // Wrap logo in img tag with base64 data URL
      const logoMarkup = `<img src="${logoBase64}" alt="Nejtrip Logo" style="width: 106px; height: 62px; display: block;" />`;
      
      let invoiceHTML;
      let filename;
      
      // Check if group or solo
      if (effectiveParticipant.group_id && effectiveGroupMembers.length > 1) {
        // Group invoice
        invoiceHTML = generateGroupInvoiceHTML(effectiveGroupMembers, trip, invoiceNumber, today, logoMarkup, customFacilities);
        filename = `Invoice_${invoiceNumber}_${effectiveParticipant.group_name || 'Group'}.pdf`;
      } else {
        // Solo invoice
        invoiceHTML = generateInvoiceHTML(effectiveParticipant, trip, invoiceNumber, today, logoMarkup, customFacilities);
        filename = `Invoice_${invoiceNumber}_${effectiveParticipant.full_name}.pdf`;
      }
      
      console.log('Invoice HTML length:', invoiceHTML?.length);
      console.log('Invoice HTML preview:', invoiceHTML?.substring(0, 500));
      
      // Generate PDF using html2canvas + jsPDF with iframe approach
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).default;
      
      // Create iframe for proper HTML rendering
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.left = '-10000px';
      iframe.style.top = '0';
      iframe.style.width = '794px';
      iframe.style.height = '1123px'; // A4 height
      iframe.style.visibility = 'hidden';
      document.body.appendChild(iframe);
      
      // Write HTML to iframe
      const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
      iframeDoc.open();
      iframeDoc.write(invoiceHTML);
      iframeDoc.close();
      
      // Wait for iframe to fully load styles and fonts
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Get the page element from iframe
      const pageElement = iframeDoc.querySelector('.page') || iframeDoc.body;
      
      // Convert HTML to canvas
      const canvas = await html2canvas(pageElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        allowTaint: false,
        windowWidth: 794,
        windowHeight: 1123
      });
      
      console.log('Canvas dimensions:', canvas.width, 'x', canvas.height);
      console.log('Canvas empty?', canvas.width === 0 || canvas.height === 0);
      
      // Debug: Check if canvas has content by sampling pixels
      const ctx = canvas.getContext('2d');
      const imageData = ctx.getImageData(0, 0, Math.min(100, canvas.width), Math.min(100, canvas.height));
      const hasContent = imageData.data.some((val, idx) => {
        // Check non-white pixels (excluding alpha channel)
        if (idx % 4 === 3) return false; // skip alpha
        return val !== 255;
      });
      console.log('Canvas has non-white pixels?', hasContent);
      
      // Remove iframe
      document.body.removeChild(iframe);
      
      // Convert canvas to PDF
      const imgData = canvas.toDataURL('image/png');
      console.log('Image data length:', imgData.length);
      console.log('Image data preview:', imgData.substring(0, 100));
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      
      const imgWidth = 210; // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(filename);
      
      // Open WhatsApp — untuk GRUP: kirim ke pendaftar/perwakilan saja
      const { sendInvoiceViaWhatsApp } = await import('./utils.js');
      let waTarget = participant;
      if (participant.group_id && groupMembers.length > 1) {
        // Cari perwakilan: is_registrant=true, atau peserta pertama yang punya phone
        const registrant = groupMembers.find(m => m.is_registrant) 
          || groupMembers.find(m => m.phone)
          || groupMembers[0];
        waTarget = registrant;
      }
      await sendInvoiceViaWhatsApp(waTarget, trip, invoiceNumber, today);
      
      showToast('success', 'Invoice Siap', 'PDF terdownload. Jendela WhatsApp sudah dibuka.');
      
      // Close modal
      setFacilitiesModal({
        isOpen: false,
        participant: null,
        groupMembers: [],
        trip: null,
        defaultFacilities: ''
      });
    } catch (error) {
      console.error('Invoice generation error:', error);
      showToast('error', 'Error', error.message || 'Gagal membuat invoice');
    } finally {
      setLoading(false);
    }
  }

  async function handleAuth(event) {
    event.preventDefault();
    if (!supabase) return;
    setLoading(true); setMessage('');
    try {
      const email = usernameToEmail(authForm.username);
      console.log('Attempting login with:', email);
      
      const { error } = await supabase.auth.signInWithPassword({
        email: email,
        password: authForm.password,
      });
      
      if (error) {
        console.error('Login error:', error);
        throw error;
      }
      
      console.log('Login successful');
      showToast('success', 'Login Berhasil', 'Selamat datang kembali!');
    } catch (e) {
      console.error('Auth error details:', e);
      showToast('error', 'Login Gagal', e.message || 'Periksa username dan password Anda');
    } finally {
      setLoading(false);
    }
  }

  /* ── Render guards ── */
  if (!authChecked) {
    return (
      <div style={S.splash}>
        <p style={S.splashText}>Memeriksa sesi…</p>
      </div>
    );
  }

  if (!session) {
    return (
      <LoginPage
        authForm={authForm} authMode={authMode} loading={loading} message={message}
        onAuth={handleAuth} onAuthFormChange={setAuthForm} onAuthModeChange={setAuthMode}
        supabase={supabase}
      />
    );
  }

  const username = emailToUsername(session.user.email);

  const desktopCollapsed = !isMobile && sidebarCollapsed;

  /* ── Main shell ── */
  return (
    <main className={`
      grid h-dvh overflow-hidden transition-[grid-template-columns] duration-300 ease-in-out
      ${isMobile ? 'grid-cols-1 grid-rows-[auto_1fr]' : (desktopCollapsed ? 'grid-cols-[74px_minmax(0,1fr)]' : 'grid-cols-[260px_minmax(0,1fr)]')}
    `}>

      {/* Mobile Header */}
      {isMobile && (
        <header className="flex items-center justify-between bg-[var(--color-tailadmin-dark)] border-b border-[#2e3a47] text-white h-[72px] shrink-0 px-4 relative z-[1001] shadow-md">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Nejtrip"
              className="h-10 w-auto max-w-[180px] object-contain drop-shadow-lg"
              onError={e => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextSibling.style.display = 'flex';
              }}
            />
            <div className="hidden items-center gap-1 text-white font-extrabold text-lg tracking-wide">
              <span className="text-nejtrip-orange drop-shadow-md">NEJ</span>
              <span className="text-nejtrip-blue drop-shadow-md">TRIP</span>
            </div>
          </div>
          <button
            className="p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            type="button"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <X size={22} className="drop-shadow-md" /> : <Menu size={22} className="drop-shadow-md" />}
          </button>
        </header>
      )}

      {/* Sidebar Overlay for Mobile */}
      {isMobile && sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[999] transition-opacity duration-300"
          style={{ top: '72px' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside className={`
        bg-[var(--color-tailadmin-dark)]
        text-[#8A99AF] flex flex-col justify-between 
        ${desktopCollapsed ? 'px-2.5' : 'px-4'} pb-5 overflow-y-auto
        transition-all duration-300 ease-in-out
        scrollbar-none
        ${isMobile 
          ? `fixed top-[72px] bottom-0 right-0 w-64 pt-4 z-[1000] border-l border-[#2e3a47] transform ${
              sidebarOpen ? 'translate-x-0' : 'translate-x-full'
            }`
          : 'sticky top-0 h-dvh border-r border-[#2e3a47]'
        }
      `}>
        {/* Desktop Logo & Collapse Toggle */}
        {!isMobile && (
          <div className={`flex items-center ${desktopCollapsed ? 'justify-center py-5' : 'justify-between py-5 px-1'} border-b border-[#2e3a47] mb-4 relative gap-2`}>
            {!desktopCollapsed && (
              <div className="relative z-10 min-w-0">
                <img
                  src="/logo.png"
                  alt="Nejtrip"
                  className="h-11 w-auto max-w-[165px] object-contain block drop-shadow-lg hover:scale-105 transition-transform duration-300"
                  onError={e => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextSibling.style.display = 'flex';
                  }}
                />
                {/* Fallback text jika logo belum diupload */}
                <div className="hidden items-center justify-center gap-1 text-white font-extrabold text-xl tracking-wide">
                  <span className="text-nejtrip-orange drop-shadow-lg">NEJ</span>
                  <span className="text-nejtrip-blue drop-shadow-lg">TRIP</span>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              title={desktopCollapsed ? 'Perlebar Sidebar' : 'Kecilkan Sidebar'}
              aria-label={desktopCollapsed ? 'Perlebar Sidebar' : 'Kecilkan Sidebar'}
              className="p-2 rounded-lg text-[#8A99AF] hover:text-white hover:bg-[var(--color-tailadmin-dark-hover)] transition-colors shrink-0 cursor-pointer"
            >
              {desktopCollapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
            </button>
          </div>
        )}

        {/* Navigation */}
        <div className="flex-1 space-y-4">
          {navSections.map(section => (
            <div key={section.title} className="space-y-1">
              {/* Section Header */}
              {!desktopCollapsed && (
                <div className="flex items-center gap-3 px-3 py-2 mb-1">
                  <p className="text-orange-400 text-xs font-bold tracking-widest uppercase opacity-60">
                    {section.title}
                  </p>
                </div>
              )}
              
              {/* Navigation Items */}
              <div className="space-y-0.5">
                {section.keys.map(key => {
                  const table = tables.find(t => t.key === key);
                  if (!table) return null;
                  // Hide "Kelola User" for non-owners
                  if (key === 'users' && userRole !== 'owner') return null;
                  const Icon = navIconMap[key] || PieChart;
                  const isActive = activeKey === key;
                  const isComingSoon = key === 'users';
                  
                  return (
                      <button
                        key={key}
                        title={desktopCollapsed ? table.label : undefined}
                        className={`
                          group w-full flex items-center ${desktopCollapsed ? 'justify-center px-0' : 'gap-3 px-4'}
                          py-2.5 rounded-sm 
                          text-sm font-medium transition-all duration-300
                          relative overflow-hidden
                          ${isActive 
                            ? 'bg-[var(--color-tailadmin-dark-hover)] text-white' 
                            : 'text-[#8A99AF] hover:bg-[var(--color-tailadmin-dark-hover)] hover:text-white'
                          }
                        `}
                      onClick={() => {
                        if (!isComingSoon) {
                          if (key === activeKey) {
                            if (isMobile) setSidebarOpen(false);
                            return;
                          }
                          confirmLeaveForm(() => {
                            if (isModalOpen) closeModal();
                            setEditingTripData(null);
                            setParticipantFormTrip(null);
                            setEditingParticipantData(null);
                            setActiveKey(key);
                            if (isMobile) setSidebarOpen(false);
                          });
                        }
                      }}
                      type="button"
                      disabled={isComingSoon}
                      style={{ opacity: isComingSoon ? 0.6 : 1, cursor: isComingSoon ? 'not-allowed' : 'pointer' }}
                    >
                      {/* Icon */}
                      <div className={`
                        flex items-center justify-center transition-all duration-300 relative z-10
                        ${isActive 
                          ? 'text-white' 
                          : 'text-[#8A99AF] group-hover:text-white'
                        }
                      `}>
                        <Icon size={18} />
                      </div>
                      
                      {/* Label */}
                      {!desktopCollapsed && (
                        <span className="relative z-10 font-medium tracking-wide flex-1 text-left">
                          {table.label}
                        </span>
                      )}

                      {/* Coming Soon Badge */}
                      {!desktopCollapsed && isComingSoon && (
                        <span className="relative z-10 text-[10px] font-bold px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-500">
                          Soon
                        </span>
                      )}
                    </button>
                  );
                })}
                
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-[#2e3a47] pt-4 space-y-2 mt-4">
          <button 
            title={desktopCollapsed ? 'Profil' : undefined}
            className={`group w-full flex items-center ${desktopCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} 
              py-2.5 rounded-sm
              text-[#8A99AF] font-medium text-sm
              transition-all duration-300 
              hover:bg-[var(--color-tailadmin-dark-hover)] hover:text-white`}
            onClick={() => {
              setShowProfileModal(true);
              if (isMobile) setSidebarOpen(false);
            }}
            type="button"
          >
            <div className="flex items-center justify-center transition-all duration-300 text-[#8A99AF] group-hover:text-white">
              <User size={18} />
            </div>
            {!desktopCollapsed && <span className="font-medium tracking-wide flex-1 text-left">Profil</span>}
          </button>
          
          <button 
            title={desktopCollapsed ? 'Logout' : undefined}
            className={`group w-full flex items-center justify-center ${desktopCollapsed ? 'px-0' : 'gap-3 px-4'} 
              bg-[var(--color-tailadmin-dark-hover)] 
              rounded-sm 
              text-[#8A99AF] font-medium h-10 text-sm
              transition-all duration-300 
              hover:text-white 
              active:scale-95`}
            onClick={() => {
              setConfirmModal({
                isOpen: true,
                type: 'logout',
                title: 'Logout?',
                message: 'Anda akan keluar dari sistem. Pastikan semua data sudah tersimpan.',
                onConfirm: () => supabase.auth.signOut(),
              });
            }}
            type="button"
          >
            <LogOut size={18} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
            {!desktopCollapsed && <span className="tracking-wide">Logout</span>}
          </button>
        </div>
      </aside>

      {/* ── Content ── */}
      <section className={`
        bg-[var(--color-tailadmin-bg)]
        flex flex-col min-w-0 overflow-y-auto
        ${isMobile ? 'h-[calc(100dvh-64px)]' : 'h-dvh'}
      `}>

        {/* Topbar / Header */}
        <header className="sticky top-0 z-[900] bg-white border-b border-[var(--color-tailadmin-stroke)] px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between gap-3 shadow-sm w-full">
          {/* Left side - Welcome & User Info */}
            <div className="min-w-0 flex-1">
              <p className="text-gray-500 text-xs sm:text-sm font-normal mb-0.5 sm:mb-1">
                Selamat datang kembali
              </p>
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <h1 className="text-gray-900 text-lg sm:text-2xl font-bold truncate">
                  {userFullName || username}
                </h1>
                {userRole && (
                  <span className={`
                    shrink-0 text-[10px] sm:text-xs font-bold px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full
                    ${userRole === 'owner' 
                      ? 'bg-orange-100 text-orange-700' 
                      : 'bg-blue-100 text-blue-700'
                    }
                  `}>
                    {userRole.toUpperCase()}
                  </span>
                )}
              </div>
            </div>
            
            {/* Right side - Date, Day & Clock in one row */}
            <div className="flex items-center gap-3 sm:gap-6 shrink-0">
              {/* Date */}
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-gray-900 text-lg font-bold">
                  {(() => {
                    const d = new Date();
                    const day = d.getDate();
                    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
                    const month = monthNames[d.getMonth()];
                    const year = d.getFullYear();
                    return `${day} ${month} ${year}`.toUpperCase();
                  })()}
                </span>
                <span className="text-gray-700 text-xs font-medium mt-1">
                  {new Date().toLocaleDateString('id-ID', { weekday: 'long' })}
                </span>
              </div>
              
              {/* Clock */}
              <div className="bg-[#f1f5f9] px-2.5 py-1.5 sm:px-4 sm:py-2 rounded border border-[#e2e8f0] text-xs sm:text-sm">
                <RealtimeClock />
              </div>
            </div>
        </header>

        {/* Main Content Area */}
        <div className={`flex-1 p-3 sm:p-6 lg:p-8 overflow-y-auto w-full`}>

        {/* Dashboard, Expenses, Itineraries, atau Table biasa */}
        {activeKey === 'dashboard' ? (
          <DashboardView records={records} stats={stats} userRole={userRole} />
        ) : activeKey === 'trips_form' ? (
          <TripFormView
            onClose={() => confirmLeaveForm(() => { setActiveKey('trips'); setEditingTripData(null); })}
            onSubmit={handleTripSubmit}
            loading={loading}
            existingTrips={records.trips || []}
            editingData={editingTripData}
          />
        ) : activeKey === 'participants_form' ? (
          <ParticipantFormView
            trip={participantFormTrip}
            trips={records.trips || []}
            onClose={() => confirmLeaveForm(() => { setActiveKey('participants'); setParticipantFormTrip(null); })}
            onSubmit={handleParticipantGroupSubmit}
            loading={loading}
          />
        ) : activeKey === 'participants_edit' && editingParticipantData ? (
          <ParticipantEditView
            participant={editingParticipantData}
            trips={records.trips || []}
            form={form}
            onChange={setForm}
            onSubmit={handleSubmit}
            onCancel={() => confirmLeaveForm(() => { setEditingParticipantData(null); setActiveKey('participants'); })}
            loading={loading}
          />
        ) : activeKey === 'expenses' && isModalOpen ? (
          <ExpenseModal
            isOpen={isModalOpen}
            editing={editing}
            initialTripId={expenseInitialTripId}
            trips={records.trips || []}
            vendorOptions={(records.vendors || []).map(v => ({ id: v.id, label: `${v.vendor_name} - ${v.vendor_type || ''}` }))}
            vendorRecords={records.vendors || []}
            employeeOptions={(records.employees || []).map(e => ({ id: e.id, label: e.full_name }))}
            loading={loading}
            message={message}
            onClose={() => { setExpenseInitialTripId(null); closeModal(); }}
            onSave={async (items) => {
              if (!supabase || !session) return;
              setLoading(true); setMessage('');
              try {
                if (editing) {
                  // Edit mode: delete old then insert new
                  const { error: deleteError } = await supabase.from('expenses').delete().eq('id', editing.id);
                  if (deleteError) throw deleteError;
                }
                for (const payload of items) {
                  const { error } = await supabase.from('expenses').insert(payload);
                  if (error) throw error;
                }
                await loadAll();
                setExpenseInitialTripId(null);
                closeModal();
                showToast('success', 'Pengeluaran Disimpan', `${items.length} pengeluaran berhasil disimpan.`);
              } catch (e) {
                console.error('Error saving expenses:', e);
                setMessage(e.message || 'Gagal menyimpan');
                showToast('error', 'Gagal Menyimpan', e.message);
              } finally {
                setLoading(false);
              }
            }}
          />
        ) : activeKey === 'expenses' ? (
          <ExpensesPanel
            expenses={filteredRows}
            trips={records.trips || []}
            vendors={records.vendors || []}
            query={query}
            onQueryChange={setQuery}
            onOpenCreateModal={(tripId = null) => { setExpenseInitialTripId(tripId); openCreateModal(); }}
            onBulkUpdate={handleBulkUpdateExpenses}
          />
        ) : activeKey === 'itineraries' && isModalOpen ? (
          <ItinerarySimpleForm
            trips={records.trips || []}
            employees={records.employees || []}
            initialTrip={itineraryInitialTrip}
            existingItineraries={records.itineraries || []}
            loading={loading}
            message={message}
            onSave={async (items) => {
              if (!supabase || !session) return;
              setLoading(true); setMessage('');
              try {
                for (const payload of items) {
                  const { error } = await supabase.from('itineraries').insert(payload);
                  if (error) throw error;
                }
                await loadAll();
                setItineraryInitialTrip(null);
                closeModal();
                showToast('success', 'Itinerary Disimpan', 'Itinerary berhasil disimpan.');
              } catch (e) {
                showToast('error', 'Gagal Menyimpan', e.message);
              } finally {
                setLoading(false);
              }
            }}
            onCancel={() => { setItineraryInitialTrip(null); closeModal(); }}
          />
        ) : activeKey === 'evaluations' && isModalOpen ? (
          <EvaluationForm
            editing={editing}
            trips={records.trips || []}
            existingEvaluations={records.evaluations || []}
            loading={loading}
            message={message}
            onSave={async (items, isEditing) => {
              if (!supabase || !session) return;
              setLoading(true); setMessage('');
              try {
                for (const payload of items) {
                  if (isEditing) {
                    const { error } = await supabase.from('evaluations').update(payload).eq('id', payload.id);
                    if (error) throw error;
                  } else {
                    const { error } = await supabase.from('evaluations').insert(payload);
                    if (error) throw error;
                  }
                }
                await loadAll();
                closeModal();
                showToast('success', isEditing ? 'Evaluasi Diperbarui' : 'Evaluasi Disimpan', isEditing ? 'Evaluasi berhasil diperbarui.' : 'Evaluasi berhasil disimpan.');
              } catch (e) {
                showToast('error', 'Gagal Menyimpan', e.message);
              } finally {
                setLoading(false);
              }
            }}
            onCancel={closeModal}
          />
        ) : activeKey === 'evaluations' ? (
          <EvaluationsPanel
            evaluations={filteredRows}
            trips={records.trips || []}
            query={query}
            onQueryChange={setQuery}
            onOpenCreateModal={openCreateModal}
            onDelete={handleDelete}
            onEdit={startEdit}
          />
        ) : activeKey === 'itineraries' && editingTrip ? (
          <ItinerarySimpleEditForm
            trip={editingTrip}
            employees={records.employees || []}
            existingItineraries={filteredRows.filter(it => it.trip_id === editingTrip.id)}
            loading={loading}
            message={message}
            onSave={async ({ itemsToInsert, itemsToDelete }) => {
              if (!supabase || !session) return;
              setLoading(true); setMessage('');
              try {
                for (const id of itemsToDelete) {
                  const { error } = await supabase.from('itineraries').delete().eq('id', id);
                  if (error) throw error;
                }
                for (const payload of itemsToInsert) {
                  const { error } = await supabase.from('itineraries').insert(payload);
                  if (error) throw error;
                }
                await loadAll();
                setEditingTrip(null);
                showToast('success', 'Itinerary Diperbarui', `Itinerary berhasil diperbarui. Send WA follow-up ke grup ${editingTrip.trip_name}`);
              } catch (e) {
                showToast('error', 'Gagal Memperbarui', e.message);
              } finally {
                setLoading(false);
              }
            }}
            onCancel={() => setEditingTrip(null)}
          />
        ) : activeKey === 'itineraries' ? (
          <ItinerariesPanel
            itineraries={filteredRows}
            trips={records.trips || []}
            participants={records.participants || []}
            employees={records.employees || []}
            query={query}
            onQueryChange={setQuery}
            onOpenCreateModal={() => { setItineraryInitialTrip(null); openCreateModal(); }}
            onCreateForTrip={(trip) => { setItineraryInitialTrip(trip); openCreateModal(); }}
            onDelete={handleDelete}
            onEdit={(trip) => setEditingTrip(trip)}
            onFollowUp={(trip) => {
              if (trip.wa_group_link) {
                // Get itineraries for this trip
                const tripItineraries = (records.itineraries || []).filter(it => it.trip_id === trip.id);
                
                // Format the message
                const message = formatMessageItineraryUpdate(trip, tripItineraries);
                
                // Show chat preview
                setChatPreviewModal({
                  isOpen: true,
                  title: `Update Itinerary - ${trip.trip_name}`,
                  message: message,
                  whatsappLink: trip.wa_group_link,
                });
              } else {
                alert('Link grup WA belum diatur untuk trip ini. Silakan edit trip dan tambahkan link grup WA.');
              }
            }}
          />
        ) : activeKey === 'participants' ? (
          <ParticipantsPanel
            participants={currentRows}
            trips={records.trips || []}
            query={query}
            onQueryChange={setQuery}
            onOpenCreateModal={openCreateModal}
            onDelete={handleDelete}
            onDeleteMany={handleDeleteMany}
            onEdit={startEdit}
            activeColumns={active.columns.slice(0, 8)}
            relationOptions={relationOptions}
            onShowChatPreview={(chatData) => {
              setChatPreviewModal({
                isOpen: true,
                title: chatData.title,
                message: chatData.message,
                whatsappLink: chatData.whatsappLink,
              });
            }}

            onProcessRefund={(participant) => {
              setConfirmModal({
                isOpen: true,
                type: 'delete',
                title: 'Selesaikan Refund?',
                message: `Tandai refund selesai untuk "${participant.full_name || '-'}"? Status akan menjadi "Batal & Refunded" dan email notifikasi akan dikirim ke kedua belah pihak.`,
                itemLabel: participant.booking_ref || '',
                onConfirm: async () => {
                  setConfirmModal(prev => ({ ...prev, isOpen: false }));
                  try {
                    setLoading(true);
                    const { error } = await supabase
                      .from('participants')
                      .update({ participant_status: 'Batal & Refunded' })
                      .eq('id', participant.id);
                    if (error) throw error;
                    await supabase
                      .from('payments')
                      .delete()
                      .eq('participant_id', participant.id);
                    showToast('success', 'Berhasil', 'Status refund diselesaikan & email dikirim');
                    const trip = (records.trips || []).find(t => t.id === participant.trip_id);
                    await sendRefundCompletedEmail(participant, trip);
                    await loadAll();
                  } catch (err) {
                    showToast('error', 'Gagal', err.message);
                  } finally {
                    setLoading(false);
                  }
                },
              });
            }}
            onSendInvoice={async (participant) => {
              const trip = (records.trips || []).find(t => t.id === participant.trip_id);
              if (!trip) {
                showToast('error', 'Error', 'Informasi trip tidak ditemukan');
                return;
              }
              let groupMembers = [];
              if (participant.group_id) {
                groupMembers = (records.participants || []).filter(p =>
                  p.group_id === participant.group_id && p.trip_id === participant.trip_id
                );
              }
              const defaultFacilities = getDefaultFacilities(trip);
              setFacilitiesModal({
                isOpen: true,
                participant,
                groupMembers,
                trip,
                defaultFacilities
              });
            }}
          />
        ) : activeKey === 'profit_distributions' ? (
          <CashflowPanel
            records={records}
            userRole={userRole}
            supabase={supabase}
            onReload={loadAll}
            onToast={showToast}
          />
        ) : (
          <TablePanel
            active={active} activeKey={activeKey}
            currentRows={currentRows} filteredRows={filteredRows}
            loading={loading} query={query} relationOptions={relationOptions}
            records={records}
            onDelete={handleDelete} onEdit={startEdit}
            onOpenCreateModal={openCreateModal} onQueryChange={setQuery}
            onShowChatPreview={(chatData) => {
              setChatPreviewModal({
                isOpen: true,
                title: chatData.title,
                message: chatData.message,
                whatsappLink: chatData.whatsappLink,
              });
            }}
            onSendInvoice={async (participant) => {
              const trip = (records.trips || []).find(t => t.id === participant.trip_id);
              if (!trip) {
                showToast('error', 'Error', 'Informasi trip tidak ditemukan');
                return;
              }
              let groupMembers = [];
              if (participant.group_id) {
                groupMembers = (records.participants || []).filter(p =>
                  p.group_id === participant.group_id && p.trip_id === participant.trip_id
                );
              }
              const defaultFacilities = getDefaultFacilities(trip);
              setFacilitiesModal({
                isOpen: true,
                participant,
                groupMembers,
                trip,
                defaultFacilities
              });
            }}
          />
        )}

        {/* Modal — hanya untuk tables biasa (bukan expenses, itineraries, evaluations) */}
        {!['expenses', 'itineraries', 'evaluations'].includes(activeKey) && isModalOpen && (
          <Modal
            active={active} activeKey={activeKey}
            editing={editing} form={form}
            isModalOpen={isModalOpen} loading={loading}
            message={message} modalMode={modalMode}
            relationOptions={relationOptions}
            onClose={closeModal}
            onFormChange={(updater) => {
              setForm(prev => {
                const next = typeof updater === 'function' ? updater(prev) : updater;
                // Auto-generate trip_code saat trip_type atau trip_category berubah, mode tambah
                if (activeKey === 'trips' && modalMode === 'add') {
                  const typeChanged     = next.trip_type     !== prev.trip_type;
                  const categoryChanged = next.trip_category !== prev.trip_category;
                  if (typeChanged || categoryChanged) {
                    const type = typeChanged     ? next.trip_type     : prev.trip_type;
                    const cat  = categoryChanged ? next.trip_category : prev.trip_category;
                    if (type && cat) {
                      next.trip_code = generateTripCode(type, cat, records.trips || []);
                    }
                  }
                }

                // Auto-calculate profit split when trip is selected
                if (activeKey === 'profit_distributions' && next.trip_id && next.trip_id !== prev.trip_id) {
                  const tripParticipants = (records.participants || []).filter(p => p.trip_id === next.trip_id).map(p => p.id);
                  const income = (records.payments || []).filter(p => tripParticipants.includes(p.participant_id)).reduce((sum, p) => sum + Number(p.amount || 0), 0);
                  
                  const expenses = (records.expenses || []).filter(e => e.trip_id === next.trip_id);
                  const uniqueExp = getUniqueExpenses(expenses, records.trips);
                  const expenseSum = uniqueExp.reduce((sum, e) => sum + Number(e.amount || 0), 0);
                  
                  const netProfit = Math.max(0, income - expenseSum);
                  
                  next.total_income = income;
                  next.total_expense = expenseSum;
                  next.net_profit = netProfit;
                  next.emergency_fund = netProfit * 0.10;
                  next.company_cash = netProfit * 0.40;
                  next.team_bonus = netProfit * 0.20;
                  next.owner1_share = netProfit * 0.15;
                  next.owner2_share = netProfit * 0.15;
                }

                return next;
              });
            }}
            onSubmit={handleSubmit}
          />
        )}

        </div>
      </section>


      {/* Password Change Modal (all users) */}
      {showPasswordModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,.3)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }} onClick={() => setShowPasswordModal(false)}>
          <div style={{
            background: '#fff', borderRadius: 18, padding: 24,
            maxWidth: 400, width: '90%', boxShadow: '0 4px 12px rgba(0,0,0,.15)'
          }} onClick={e => e.stopPropagation()}>
            <h2 style={{ color: '#0f2d38', fontSize: 18, fontWeight: 700, margin: '0 0 16px' }}>
              Ubah Password
            </h2>
            <form onSubmit={e => {
              e.preventDefault();
              changePassword();
            }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  Password Lama
                </label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={e => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                  placeholder="Masukkan password lama"
                  required
                  style={{
                    width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                    borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                    outline: 'none', transition: 'border-color .15s'
                  }}
                  onFocus={e => e.target.style.borderColor = BLUE}
                  onBlur={e => e.target.style.borderColor = '#d1d5db'}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  Password Baru
                </label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={e => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                  placeholder="Minimal 6 karakter"
                  required
                  minLength={6}
                  style={{
                    width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                    borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                    outline: 'none', transition: 'border-color .15s'
                  }}
                  onFocus={e => e.target.style.borderColor = BLUE}
                  onBlur={e => e.target.style.borderColor = '#d1d5db'}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  Konfirmasi Password Baru
                </label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={e => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  placeholder="Ulangi password baru"
                  required
                  minLength={6}
                  style={{
                    width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                    borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                    outline: 'none', transition: 'border-color .15s'
                  }}
                  onFocus={e => e.target.style.borderColor = BLUE}
                  onBlur={e => e.target.style.borderColor = '#d1d5db'}
                />
              </div>
              {message && (
                <p style={{
                  color: message.includes('berhasil') ? '#16a34a' : '#dc2626',
                  fontSize: 12, margin: 0
                }}>
                  {message}
                </p>
              )}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 4 }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordModal(false);
                    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                  }}
                  style={{
                    background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: 9,
                    color: '#374151', fontWeight: 600, padding: '10px 18px', cursor: 'pointer'
                  }}
                  disabled={loading}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  style={{
                    background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0,
                    borderRadius: 9, color: '#fff', fontWeight: 700, padding: '10px 18px',
                    cursor: 'pointer'
                  }}
                  disabled={loading}
                >
                  {loading ? 'Mengubah...' : 'Ubah Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Role Assignment Modal (Owner only) */}
      {userRole === 'owner' && showRoleModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,.3)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }} onClick={() => setShowRoleModal(false)}>
          <div style={{
            background: '#fff', borderRadius: 18, padding: 24,
            maxWidth: 400, width: '90%', boxShadow: '0 4px 12px rgba(0,0,0,.15)'
          }} onClick={e => e.stopPropagation()}>
            <h2 style={{ color: '#0f2d38', fontSize: 18, fontWeight: 700, margin: '0 0 16px' }}>
              Berikan Role
            </h2>
            <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 16px' }}>
              Masukkan email user dan pilih role yang ingin diberikan.
            </p>
            <form onSubmit={e => {
              e.preventDefault();
              const email = e.currentTarget.email.value;
              const role = e.currentTarget.role.value;
              assignRoleToUser(email, role);
            }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  Email User
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="user@example.com"
                  required
                  style={{
                    width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                    borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                    outline: 'none', transition: 'border-color .15s'
                  }}
                  onFocus={e => e.target.style.borderColor = BLUE}
                  onBlur={e => e.target.style.borderColor = '#d1d5db'}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  Role
                </label>
                <select
                  name="role"
                  required
                  style={{
                    width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                    borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                    outline: 'none', cursor: 'pointer'
                  }}
                >
                  <option value="">-- Pilih Role --</option>
                  <option value="admin">Admin</option>
                  <option value="owner">Owner</option>
                </select>
              </div>
              {message && (
                <p style={{
                  color: message.includes('berhasil') ? '#16a34a' : '#dc2626',
                  fontSize: 12, margin: 0
                }}>
                  {message}
                </p>
              )}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  style={{
                    background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: 9,
                    color: '#374151', fontWeight: 600, padding: '10px 18px', cursor: 'pointer'
                  }}
                  disabled={loading}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  style={{
                    background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0,
                    borderRadius: 9, color: '#fff', fontWeight: 700, padding: '10px 18px',
                    cursor: 'pointer'
                  }}
                  disabled={loading}
                >
                  {loading ? 'Mengatur...' : 'Berikan Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Chat Preview Modal */}
      <ChatPreviewModal
        isOpen={chatPreviewModal.isOpen}
        title={chatPreviewModal.title}
        message={chatPreviewModal.message}
        whatsappLink={chatPreviewModal.whatsappLink}
        onClose={() => setChatPreviewModal(prev => ({ ...prev, isOpen: false }))}
        onSend={() => {
          if (chatPreviewModal.whatsappLink) {
            openWhatsAppLink(chatPreviewModal.whatsappLink);
            setChatPreviewModal(prev => ({ ...prev, isOpen: false }));
          }
        }}
      />

      {/* Invoice Facilities Modal */}
      <InvoiceFacilitiesModal
        isOpen={facilitiesModal.isOpen}
        participant={facilitiesModal.participant}
        groupMembers={facilitiesModal.groupMembers}
        trip={facilitiesModal.trip}
        defaultFacilities={facilitiesModal.defaultFacilities}
        loading={loading}
        onGenerate={handleGenerateInvoiceWithFacilities}
        onClose={() => setFacilitiesModal({
          isOpen: false,
          participant: null,
          groupMembers: [],
          trip: null,
          defaultFacilities: ''
        })}
      />

      {/* Participant Group Form */}
      {showParticipantGroupForm && (
        <ParticipantGroupForm
          trip={participantFormTrip}
          trips={records.trips || []}
          onSubmit={handleParticipantGroupSubmit}
          onCancel={() => {
            setShowParticipantGroupForm(false);
            setParticipantFormTrip(null);
          }}
        />
      )}

      {/* Profile Edit Modal */}
      {showProfileModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,.3)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }} onClick={() => setShowProfileModal(false)}>
          <div style={{
            background: '#fff', borderRadius: 18, padding: 0,
            maxWidth: 500, width: '94%', maxHeight: '90dvh', overflowY: 'auto',
            boxShadow: '0 4px 12px rgba(0,0,0,.15)',
            display: 'flex', flexDirection: isMobile ? 'column' : 'row'
          }} onClick={e => e.stopPropagation()}>
            {/* Left side - Actions */}
            <div style={{
              background: '#f3f4f6',
              padding: isMobile ? '12px 16px' : '24px 16px',
              display: 'flex',
              flexDirection: isMobile ? 'row' : 'column',
              gap: 8,
              minWidth: isMobile ? 'auto' : 140
            }}>
              <button
                onClick={() => {
                  setProfileForm(prev => ({ ...prev, editMode: 'name' }));
                }}
                style={{
                  background: profileForm.editMode === 'name' ? BLUE : 'transparent',
                  color: profileForm.editMode === 'name' ? '#fff' : '#374151',
                  border: 'none', borderRadius: 9, padding: '10px 12px',
                  fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  transition: 'all .15s'
                }}
              >
                Edit Nama
              </button>
              <button
                onClick={() => {
                  setProfileForm(prev => ({ ...prev, editMode: 'password' }));
                }}
                style={{
                  background: profileForm.editMode === 'password' ? BLUE : 'transparent',
                  color: profileForm.editMode === 'password' ? '#fff' : '#374151',
                  border: 'none', borderRadius: 9, padding: '10px 12px',
                  fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  transition: 'all .15s'
                }}
              >
                Ganti Password
              </button>
            </div>

            {/* Right side - Content */}
            <div style={{ flex: 1, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ color: '#0f2d38', fontSize: 18, fontWeight: 700, margin: 0 }}>
                Profil Saya
              </h2>

              {!profileForm.editMode && (
                <>
                  {/* View Mode */}
                  <div>
                    <label style={{ display: 'block', color: '#9ca3af', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      USERNAME
                    </label>
                    <p style={{ color: '#374151', fontSize: 14, margin: 0, fontWeight: 500 }}>
                      {profileForm.username}
                    </p>
                  </div>
                  <div>
                    <label style={{ display: 'block', color: '#9ca3af', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      NAMA LENGKAP
                    </label>
                    <p style={{ color: '#374151', fontSize: 14, margin: 0, fontWeight: 500 }}>
                      {profileForm.full_name || 'Belum diatur'}
                    </p>
                  </div>
                  <div>
                    <label style={{ display: 'block', color: '#9ca3af', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      PASSWORD
                    </label>
                    <p style={{ color: '#374151', fontSize: 14, margin: 0, fontWeight: 500 }}>
                      ••••••••
                    </p>
                  </div>
                </>
              )}

              {profileForm.editMode === 'name' && (
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  if (!supabase || !session) return;
                  setLoading(true); setMessage('');
                  try {
                    const { error: updateError } = await supabase.from('user_roles').update({ full_name: profileForm.full_name }).eq('user_id', session.user.id);
                    if (updateError) throw updateError;
                    setUserFullName(profileForm.full_name);
                    showToast('success', 'Nama Berhasil Diubah', 'Nama Anda telah berhasil diperbarui.');
                    setProfileForm(prev => ({ ...prev, editMode: null }));
                  } catch (e) {
                    showToast('error', 'Gagal Mengubah Nama', e.message);
                  } finally {
                    setLoading(false);
                  }
                }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      value={profileForm.full_name}
                      onChange={e => setProfileForm(prev => ({ ...prev, full_name: e.target.value }))}
                      placeholder="Masukkan nama lengkap"
                      style={{
                        width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                        borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                        outline: 'none', transition: 'border-color .15s'
                      }}
                      onFocus={e => e.target.style.borderColor = BLUE}
                      onBlur={e => e.target.style.borderColor = '#d1d5db'}
                      autoFocus
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={() => setProfileForm(prev => ({ ...prev, editMode: null }))}
                      style={{
                        background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: 9,
                        color: '#374151', fontWeight: 600, padding: '10px 16px', cursor: 'pointer',
                        fontSize: 13
                      }}
                      disabled={loading}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      style={{
                        background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0,
                        borderRadius: 9, color: '#fff', fontWeight: 700, padding: '10px 16px',
                        cursor: 'pointer', fontSize: 13, opacity: loading ? 0.6 : 1
                      }}
                      disabled={loading}
                    >
                      {loading ? 'Menyimpan...' : 'Simpan'}
                    </button>
                  </div>
                </form>
              )}

              {profileForm.editMode === 'password' && (
                <form onSubmit={changePassword} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                      Password Lama
                    </label>
                    <input
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={e => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                      placeholder="Masukkan password lama"
                      required
                      style={{
                        width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                        borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                        outline: 'none', transition: 'border-color .15s'
                      }}
                      onFocus={e => e.target.style.borderColor = BLUE}
                      onBlur={e => e.target.style.borderColor = '#d1d5db'}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                      Password Baru
                    </label>
                    <input
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={e => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                      placeholder="Masukkan password baru"
                      required
                      style={{
                        width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                        borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                        outline: 'none', transition: 'border-color .15s'
                      }}
                      onFocus={e => e.target.style.borderColor = BLUE}
                      onBlur={e => e.target.style.borderColor = '#d1d5db'}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                      Konfirmasi Password Baru
                    </label>
                    <input
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={e => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      placeholder="Ulangi password baru"
                      required
                      style={{
                        width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                        borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                        outline: 'none', transition: 'border-color .15s'
                      }}
                      onFocus={e => e.target.style.borderColor = BLUE}
                      onBlur={e => e.target.style.borderColor = '#d1d5db'}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={() => setProfileForm(prev => ({ ...prev, editMode: null }))}
                      style={{
                        background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: 9,
                        color: '#374151', fontWeight: 600, padding: '10px 16px', cursor: 'pointer',
                        fontSize: 13
                      }}
                      disabled={loading}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      style={{
                        background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0,
                        borderRadius: 9, color: '#fff', fontWeight: 700, padding: '10px 16px',
                        cursor: 'pointer', fontSize: 13, opacity: loading ? 0.6 : 1
                      }}
                      disabled={loading}
                    >
                      {loading ? 'Menyimpan...' : 'Simpan'}
                    </button>
                  </div>
                </form>
              )}

              {message && (
                <p style={{
                  color: message.includes('berhasil') ? '#16a34a' : '#dc2626',
                  fontSize: 12, margin: 0
                }}>
                  {message}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirm Modal — Delete or Logout */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        type={confirmModal.type}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        itemLabel={confirmModal.itemLabel}
        loading={loading}
        onConfirm={() => {
          if (confirmModal.onConfirm) {
            confirmModal.onConfirm();
          }
        }}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      />

      {/* Toast Notification */}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </main>
  );
}

export default App;
