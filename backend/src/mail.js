const nodemailer = require("nodemailer");

function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function sendPasswordResetEmail({ to, resetUrl, userName }) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;

  const html = `
    <p>Hello ${userName || "there"},</p>
    <p>You requested a password reset for Clinic Mini System.</p>
    <p><a href="${resetUrl}">Reset your password</a></p>
    <p>This link expires in 1 hour. If you did not request this, ignore this email.</p>
  `;

  const transporter = createTransporter();
  await transporter.sendMail({
    from,
    to,
    subject: "Reset your Clinic Mini System password",
    html,
    text: `Reset your password: ${resetUrl}`,
  });
}

module.exports = { isSmtpConfigured, sendPasswordResetEmail };
