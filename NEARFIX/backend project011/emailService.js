/* ============================================================
   utils/emailService.js
   Email sending utility using Nodemailer
   ============================================================ */

const nodemailer = require('nodemailer');

/* ── Create transporter ── */
const createTransporter = () => {
  return nodemailer.createTransport({
    host:   process.env.EMAIL_HOST  || 'smtp.gmail.com',
    port:   parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

/* ── Base email HTML wrapper ── */
const emailWrapper = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background:#f4f6fa; margin:0; padding:0; }
    .container { max-width:600px; margin:30px auto; background:#fff; border-radius:12px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.08); }
    .header { background:#0A1628; padding:32px 40px; text-align:center; }
    .logo { font-size:28px; font-weight:900; color:#fff; letter-spacing:1px; }
    .logo span { color:#C9A84C; }
    .body { padding:36px 40px; color:#333; line-height:1.7; }
    .body h2 { color:#0A1628; font-size:1.4rem; margin-bottom:16px; }
    .highlight { background:#f8f5ec; border-left:4px solid #C9A84C; padding:16px 20px; border-radius:0 8px 8px 0; margin:20px 0; }
    .highlight p { margin:6px 0; color:#555; font-size:0.9rem; }
    .highlight strong { color:#0A1628; }
    .btn { display:inline-block; background:#C9A84C; color:#0A1628; padding:13px 28px; border-radius:50px; text-decoration:none; font-weight:700; font-size:0.9rem; margin-top:20px; }
    .footer { background:#f8f9fc; padding:20px 40px; text-align:center; font-size:0.78rem; color:#999; border-top:1px solid #eee; }
    .footer a { color:#C9A84C; text-decoration:none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">NEAR<span>FIX</span></div>
    </div>
    <div class="body">${content}</div>
    <div class="footer">
      &copy; ${new Date().getFullYear()} NEAR FIX. All Rights Reserved.<br/>
      12, Sindhi Colony, Jaipur, Rajasthan 302004 &bull;
      <a href="mailto:hello@nearfix.in">hello@nearfix.in</a> &bull;
      +91 98765 43210
    </div>
  </div>
</body>
</html>`;

/* ── Send booking confirmation to customer ── */
const sendBookingConfirmation = async (booking) => {
  const transporter = createTransporter();
  if (!booking.email) return; // skip if no email

  const html = emailWrapper(`
    <h2>Booking Confirmed! ✅</h2>
    <p>Hi <strong>${booking.name}</strong>,</p>
    <p>Thank you for choosing <strong>NEAR FIX</strong>! We've received your service booking and our team will call you within <strong>30 minutes</strong> to confirm your appointment.</p>
    <div class="highlight">
      <p><strong>Booking Reference:</strong> ${booking.booking_ref}</p>
      <p><strong>Service:</strong> ${booking.service_name}</p>
      <p><strong>Date:</strong> ${booking.booking_date}</p>
      <p><strong>Time Slot:</strong> ${booking.booking_time}</p>
      <p><strong>Address:</strong> ${booking.address}</p>
    </div>
    <p>If you have any questions, feel free to call us at <strong>+91 98765 43210</strong> or reply to this email.</p>
    <a href="mailto:support@nearfix.in" class="btn">Contact Support</a>
    <p style="margin-top:24px;font-size:0.85rem;color:#888;">Please save your booking reference for future correspondence.</p>
  `);

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'NEAR FIX <noreply@nearfix.in>',
    to:   booking.email,
    subject: `Booking Confirmed – ${booking.booking_ref} | NEAR FIX`,
    html
  });
};

/* ── Send new booking alert to admin ── */
const sendAdminBookingAlert = async (booking) => {
  const transporter = createTransporter();
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@nearfix.in';

  const html = emailWrapper(`
    <h2>🔔 New Booking Received</h2>
    <p>A new service booking has been submitted on NEAR FIX.</p>
    <div class="highlight">
      <p><strong>Ref:</strong> ${booking.booking_ref}</p>
      <p><strong>Customer:</strong> ${booking.name}</p>
      <p><strong>Phone:</strong> ${booking.phone}</p>
      <p><strong>Email:</strong> ${booking.email || 'Not provided'}</p>
      <p><strong>Service:</strong> ${booking.service_name}</p>
      <p><strong>Date:</strong> ${booking.booking_date}</p>
      <p><strong>Time:</strong> ${booking.booking_time}</p>
      <p><strong>Address:</strong> ${booking.address}</p>
      ${booking.message ? `<p><strong>Notes:</strong> ${booking.message}</p>` : ''}
    </div>
    <p>Please confirm this booking and assign a professional as soon as possible.</p>
  `);

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'NEAR FIX <noreply@nearfix.in>',
    to:   adminEmail,
    subject: `New Booking: ${booking.service_name} – ${booking.booking_ref}`,
    html
  });
};

/* ── Send contact form notification to admin ── */
const sendContactNotification = async (contact) => {
  const transporter = createTransporter();
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@nearfix.in';

  const html = emailWrapper(`
    <h2>📩 New Contact Message</h2>
    <div class="highlight">
      <p><strong>From:</strong> ${contact.name}</p>
      <p><strong>Email:</strong> ${contact.email}</p>
      ${contact.phone ? `<p><strong>Phone:</strong> ${contact.phone}</p>` : ''}
      ${contact.subject ? `<p><strong>Subject:</strong> ${contact.subject}</p>` : ''}
    </div>
    <p><strong>Message:</strong></p>
    <p style="background:#f9f9f9;padding:16px;border-radius:8px;color:#444;">${contact.message}</p>
  `);

  await transporter.sendMail({
    from:    process.env.EMAIL_FROM || 'NEAR FIX <noreply@nearfix.in>',
    to:      adminEmail,
    replyTo: contact.email,
    subject: `Contact Form: ${contact.subject || 'General Enquiry'} – ${contact.name}`,
    html
  });
};

/* ── Send booking status update to customer ── */
const sendStatusUpdate = async (booking, newStatus) => {
  const transporter = createTransporter();
  if (!booking.email) return;

  const statusMessages = {
    confirmed:    { title: 'Booking Confirmed ✅', msg: 'A professional has been assigned and will arrive at your scheduled time.' },
    in_progress:  { title: 'Service In Progress 🔧', msg: 'Your service professional has started the job.' },
    completed:    { title: 'Service Completed 🎉', msg: 'Your service has been completed. We hope you\'re satisfied!' },
    cancelled:    { title: 'Booking Cancelled ❌', msg: 'Your booking has been cancelled. Contact us if you have questions.' }
  };

  const info = statusMessages[newStatus] || { title: 'Booking Update', msg: `Your booking status is now: ${newStatus}` };

  const html = emailWrapper(`
    <h2>${info.title}</h2>
    <p>Hi <strong>${booking.name}</strong>,</p>
    <p>${info.msg}</p>
    <div class="highlight">
      <p><strong>Booking Reference:</strong> ${booking.booking_ref}</p>
      <p><strong>Service:</strong> ${booking.service_name}</p>
      <p><strong>Status:</strong> ${newStatus.replace('_', ' ').toUpperCase()}</p>
    </div>
    <p>For any queries, call us at <strong>+91 98765 43210</strong>.</p>
  `);

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'NEAR FIX <noreply@nearfix.in>',
    to:   booking.email,
    subject: `${info.title} – ${booking.booking_ref} | NEAR FIX`,
    html
  });
};

module.exports = {
  sendBookingConfirmation,
  sendAdminBookingAlert,
  sendContactNotification,
  sendStatusUpdate
};
