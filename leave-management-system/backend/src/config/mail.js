const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host:   'smtp.zoho.in',
  port:   465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Send a plain-text or HTML email.
 * @param {string}  to      - Recipient address
 * @param {string}  subject - Email subject
 * @param {string}  text    - Plain-text body
 * @param {string}  [html]  - Optional HTML body
 * @param {Array}   [attachments] - Optional nodemailer attachments array
 */
const sendMail = async (to, subject, text, html = null, attachments = []) => {
  if (!to) return;
  try {
    const info = await transporter.sendMail({
      from: `"Avanteec System" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      ...(html        ? { html }        : {}),
      ...(attachments.length ? { attachments } : {}),
    });
    console.log('✅ Email sent:', info.response);
  } catch (err) {
    console.error('❌ Email failed:', err.message);
  }
};

module.exports = { transporter, sendMail };
