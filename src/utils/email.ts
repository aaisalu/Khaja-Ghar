import crypto from 'crypto';

import nodemailer from 'nodemailer';

import { config } from '../config/env.ts';

// Generate secure random token
export const generateResetToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

// Email configuration (you'll need to set up your email service)
const transporter = nodemailer.createTransport({
  host: config.email.host,
  port: config.email.port,
  secure: false,
  auth: {
    user: config.email.user,
    pass: config.email.pass,
  },
});

interface EmailData {
  token: string;
  name?: string;
}

export const sendEmail = async (
  to: string,
  type: 'verify' | 'reset',
  data: EmailData
): Promise<void> => {
  const { token, name } = data;
  const baseUrl = config.email.frontendUrl;

  let subject: string;
  let html: string;

  if (type === 'verify') {
    subject = 'Verify Your Email Address';
    html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome${name ? ` ${name}` : ''}!</h2>
        <p>Thank you for registering. Please verify your email address by clicking the link below:</p>
        <a href="${baseUrl}/verify-email/${token}"
           style="display: inline-block; background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
          Verify Email
        </a>
        <p>If the button doesn't work, copy and paste this link into your browser:</p>
        <p>${baseUrl}/verify-email/${token}</p>
        <p>This link will expire in 24 hours.</p>
        <p>If you didn't create this account, you can safely ignore this email.</p>
      </div>
    `;
  } else {
    subject = 'Reset Your Password';
    html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>You requested a password reset. Click the link below to create a new password:</p>
        <a href="${baseUrl}/reset-password/${token}"
           style="display: inline-block; background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
          Reset Password
        </a>
        <p>If the button doesn't work, copy and paste this link into your browser:</p>
        <p>${baseUrl}/reset-password/${token}</p>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this password reset, you can safely ignore this email.</p>
      </div>
    `;
  }

  try {
    await transporter.sendMail({
      from: config.email.fromEmail,
      to,
      subject,
      html,
    });
    console.log(`${type} email sent successfully to ${to}`);
  } catch (error) {
    console.error(`Failed to send ${type} email to ${to}:`, error);
    throw new Error(`Failed to send ${type} email`);
  }
};
