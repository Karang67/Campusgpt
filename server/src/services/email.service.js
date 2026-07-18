import nodemailer from "nodemailer";
import logger from "../utils/logger.js";

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === "true",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const getOTPEmailHTML = (name, otp) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: 'Segoe UI', sans-serif; background: #0f0f1a; margin: 0; padding: 0;">
  <div style="max-width: 600px; margin: 40px auto; background: #1a1a2e; border-radius: 16px; overflow: hidden; border: 1px solid #2d2d4e;">
    <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 40px; text-align: center;">
      <h1 style="color: white; margin: 0; font-size: 28px;">🎓 CampusGPT</h1>
      <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0;">AI-Powered University Assistant</p>
    </div>
    <div style="padding: 40px;">
      <h2 style="color: #e2e8f0; margin: 0 0 16px;">Verify Your Email</h2>
      <p style="color: #94a3b8; margin: 0 0 24px;">Hi ${name}, use this OTP to verify your account:</p>
      <div style="background: #0f0f1a; border: 2px solid #6366f1; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
        <span style="font-size: 40px; font-weight: 800; letter-spacing: 12px; color: #6366f1;">${otp}</span>
      </div>
      <p style="color: #64748b; font-size: 14px;">This OTP is valid for <strong style="color: #94a3b8;">10 minutes</strong>. Do not share it with anyone.</p>
    </div>
    <div style="background: #0f0f1a; padding: 20px; text-align: center;">
      <p style="color: #475569; font-size: 12px; margin: 0;">© 2025 CampusGPT. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;

const getPasswordResetHTML = (name, resetUrl) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: 'Segoe UI', sans-serif; background: #0f0f1a; margin: 0; padding: 0;">
  <div style="max-width: 600px; margin: 40px auto; background: #1a1a2e; border-radius: 16px; overflow: hidden; border: 1px solid #2d2d4e;">
    <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 40px; text-align: center;">
      <h1 style="color: white; margin: 0; font-size: 28px;">🎓 CampusGPT</h1>
    </div>
    <div style="padding: 40px;">
      <h2 style="color: #e2e8f0; margin: 0 0 16px;">Reset Your Password</h2>
      <p style="color: #94a3b8; margin: 0 0 24px;">Hi ${name}, click the button below to reset your password:</p>
      <div style="text-align: center; margin: 32px 0;">
        <a href="${resetUrl}" style="background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">Reset Password</a>
      </div>
      <p style="color: #64748b; font-size: 14px;">This link expires in <strong style="color: #94a3b8;">1 hour</strong>. If you didn't request this, ignore this email.</p>
    </div>
  </div>
</body>
</html>`;

/**
 * Send OTP verification email
 * @param {string} to - recipient email
 * @param {string} name - user name
 * @param {string} otp - 6-digit OTP
 */
export const sendOTPEmail = async (to, name, otp) => {
  try {
    logger.info(`[DEV ONLY] OTP verification code for ${to} (${name}): ${otp}`);
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"CampusGPT" <${process.env.EMAIL_USER}>`,
      to,
      subject: `${otp} — Your CampusGPT Verification Code`,
      html: getOTPEmailHTML(name, otp),
    });
    logger.info(`OTP email sent to ${to}`);
  } catch (error) {
    logger.error(`Failed to send OTP email to ${to}: ${error.message}`);
    if (process.env.NODE_ENV === "production") {
      throw error;
    }
    logger.warn(`Continuing in development mode using printed OTP: ${otp}`);
  }
};

/**
 * Send password reset email
 * @param {string} to - recipient email
 * @param {string} name - user name
 * @param {string} resetUrl - reset password URL
 */
export const sendPasswordResetEmail = async (to, name, resetUrl) => {
  try {
    logger.info(`[DEV ONLY] Password reset link for ${to} (${name}): ${resetUrl}`);
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"CampusGPT" <${process.env.EMAIL_USER}>`,
      to,
      subject: "CampusGPT — Password Reset Request",
      html: getPasswordResetHTML(name, resetUrl),
    });
    logger.info(`Password reset email sent to ${to}`);
  } catch (error) {
    logger.error(`Failed to send reset email to ${to}: ${error.message}`);
    if (process.env.NODE_ENV === "production") {
      throw error;
    }
    logger.warn(`Continuing in development mode using printed reset link: ${resetUrl}`);
  }
};
