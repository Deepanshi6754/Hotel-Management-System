import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const transporter =
  env.smtp.host && env.smtp.user
    ? nodemailer.createTransport({
        host: env.smtp.host,
        port: env.smtp.port,
        secure: env.smtp.port === 465,
        auth: { user: env.smtp.user, pass: env.smtp.pass },
      })
    : null;

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!transporter) {
    logger.info('[Email Dispatch] SMTP not configured; simulated email delivery', { to, subject });
    return { mocked: true };
  }

  return transporter.sendMail({
    from: env.smtp.from,
    to,
    subject,
    text,
    html,
  });
};

export const sendVerificationEmail = async ({ email, name, token }) => {
  const verifyUrl = `${env.frontendUrl}/verify-email?token=${encodeURIComponent(token)}`;
  return sendEmail({
    to: email,
    subject: 'Verify your HotelEase account email',
    text: `Hi ${name}, verify your HotelEase account using this link: ${verifyUrl} (expires in 24 hours).`,
    html: `<p>Hi ${name},</p><p>Verify your HotelEase account by clicking below (expires in 24 hours):</p><p><a href="${verifyUrl}">Verify Email</a></p>`,
  });
};

export const sendPasswordResetEmail = async ({ email, name, token }) => {
  const resetUrl = `${env.frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;
  return sendEmail({
    to: email,
    subject: 'Reset your HotelEase password',
    text: `Hi ${name}, reset your password using this link: ${resetUrl} (expires in 30 minutes).`,
    html: `<p>Hi ${name},</p><p>Reset your password by clicking below (expires in 30 minutes):</p><p><a href="${resetUrl}">Reset Password</a></p>`,
  });
};
