import nodemailer from 'nodemailer';
import env from '../config/env.js';

let transporter = null;

if (env.smtp.host && env.smtp.user && env.smtp.pass) {
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
}

export const sendPasswordResetEmail = async ({ to, fullName, resetUrl }) => {
  if (!transporter) {
    if (env.nodeEnv !== 'test') {
      console.log(`\n[Cast Hub Dev Email] Password reset link for ${to}: ${resetUrl}\n`);
    }
    return { delivered: false, previewUrl: resetUrl };
  }

  await transporter.sendMail({
    from: env.smtp.from,
    to,
    subject: 'Reset your Cast Hub password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a;">
        <h2 style="color: #0f172a;">Cast Hub Password Reset</h2>
        <p>Hi ${fullName},</p>
        <p>We received a request to reset your Cast Hub password. Click the button below to choose a new password (valid for 1 hour):</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background: #0f172a; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            Reset Password
          </a>
        </p>
        <p style="font-size: 13px; color: #64748b;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });

  return { delivered: true };
};
