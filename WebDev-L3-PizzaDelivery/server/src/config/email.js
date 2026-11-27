import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import env from './env.js';

let transporter = null;

// ============================================
// EMAIL TRANSPORT CONFIGURATION
// ============================================

export const getEmailTransporter = async () => {
  if (transporter) return transporter;

  if (env.NODE_ENV === 'test') {
    // Stream transport for automated tests
    transporter = nodemailer.createTransport({
      streamTransport: true,
      newline: 'unix',
      buffer: true,
    });

  } else if (env.NODE_ENV === 'production' || env.RESEND_API_KEY) {
    // Production email delivery via Resend HTTPS API
    const resend = new Resend(env.RESEND_API_KEY);

    transporter = {
      async sendMail({ from, to, subject, html, text }) {
        const { data, error } = await resend.emails.send({
          from,
          to,
          subject,
          html,
          ...(text ? { text } : {}),
        });

        if (error) {
          throw new Error(
            `Resend email failed: ${error.message}`
          );
        }

        if (!data?.id) {
          throw new Error('Resend did not return an email ID');
        }

        return {
          messageId: data.id,
        };
      },
    };

  } else if (env.EMAIL_HOST === 'ethereal') {
    // Ethereal for local development
    const testAccount = await nodemailer.createTestAccount();

    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,

      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },

      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

  } else {
    // Custom SMTP for local development
    const securePorts = [465, 2465];
    const useImplicitTLS = securePorts.includes(env.EMAIL_PORT);

    transporter = nodemailer.createTransport({
      host: env.EMAIL_HOST,
      port: env.EMAIL_PORT,
      secure: useImplicitTLS,
      requireTLS: !useImplicitTLS,

      auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASS,
      },

      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }

  return transporter;
};

// ============================================
// SEND EMAIL VERIFICATION
// ============================================

export const sendVerificationEmail = async (email, token) => {
  const verificationUrl =
    `${env.CLIENT_URL.replace(/\/+$/, '')}/verify-email?token=${encodeURIComponent(token)}`;

  try {
    const transporter = await getEmailTransporter();

    const info = await transporter.sendMail({
      from:
        env.EMAIL_FROM ||
        '"SUNNYS Pizza" <noreply@sunnyspizza.com>',

      to: email,

      subject: 'Verify Your Email - SUNNYS Pizza',

      html: `
        <div style="
          font-family: Arial, sans-serif;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
          color: #333;
        ">

          <h2 style="color: #e63946;">
            Welcome to SUNNYS Pizza!
          </h2>

          <p>
            Thank you for creating an account with SUNNYS Pizza.
          </p>

          <p>
            Please verify your email address by clicking
            the button below:
          </p>

          <div style="
            text-align: center;
            margin: 30px 0;
          ">

            <a
              href="${verificationUrl}"
              style="
                background-color: #e63946;
                color: #ffffff;
                padding: 12px 24px;
                text-decoration: none;
                border-radius: 6px;
                font-weight: bold;
                display: inline-block;
              "
            >
              Verify Email
            </a>

          </div>

          <p>
            Alternatively, copy and paste this link
            into your browser:
          </p>

          <p>
            <a href="${verificationUrl}">
              ${verificationUrl}
            </a>
          </p>

          <p>
            This verification link will expire in 24 hours.
          </p>

          <p>
            If you did not create an account,
            please ignore this email.
          </p>

          <hr style="
            border: none;
            border-top: 1px solid #ddd;
            margin: 30px 0;
          ">

          <p style="
            font-size: 12px;
            color: #777;
            text-align: center;
          ">
            SUNNYS Pizza
            <br>
            Fresh Pizza, Delivered With Love!
          </p>

        </div>
      `,
    });

    if (
      env.NODE_ENV === 'development' &&
      env.EMAIL_HOST === 'ethereal' &&
      !env.RESEND_API_KEY
    ) {
      console.log(
        'Preview URL: %s',
        nodemailer.getTestMessageUrl(info)
      );
    }

    return info;

  } catch (error) {
    if (env.NODE_ENV === 'test') {
      return {
        messageId: 'test-message-id',
      };
    }

    console.error(
      'Failed to send verification email:',
      error.message
    );

    throw error;
  }
};

// ============================================
// SEND PASSWORD RESET EMAIL
// ============================================

export const sendPasswordResetEmail = async (email, token) => {
  const resetUrl =
    `${env.CLIENT_URL.replace(/\/+$/, '')}/reset-password?token=${encodeURIComponent(token)}`;

  try {
    const transporter = await getEmailTransporter();

    const info = await transporter.sendMail({
      from:
        env.EMAIL_FROM ||
        '"SUNNYS Pizza" <noreply@sunnyspizza.com>',

      to: email,

      subject: 'Reset Your Password - SUNNYS Pizza',

      html: `
        <div style="
          font-family: Arial, sans-serif;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
          color: #333;
        ">

          <h2 style="color: #e63946;">
            Password Reset Request
          </h2>

          <p>
            We received a request to reset your
            SUNNYS Pizza account password.
          </p>

          <p>
            Click the button below to reset your password:
          </p>

          <div style="
            text-align: center;
            margin: 30px 0;
          ">

            <a
              href="${resetUrl}"
              style="
                background-color: #e63946;
                color: #ffffff;
                padding: 12px 24px;
                text-decoration: none;
                border-radius: 6px;
                font-weight: bold;
                display: inline-block;
              "
            >
              Reset Password
            </a>

          </div>

          <p>
            Alternatively, copy and paste this link
            into your browser:
          </p>

          <p>
            <a href="${resetUrl}">
              ${resetUrl}
            </a>
          </p>

          <p>
            This password reset link will expire
            in 1 hour.
          </p>

          <p>
            If you did not request a password reset,
            please ignore this email.
          </p>

          <hr style="
            border: none;
            border-top: 1px solid #ddd;
            margin: 30px 0;
          ">

          <p style="
            font-size: 12px;
            color: #777;
            text-align: center;
          ">
            SUNNYS Pizza
            <br>
            Fresh Pizza, Delivered With Love!
          </p>

        </div>
      `,
    });

    if (
      env.NODE_ENV === 'development' &&
      env.EMAIL_HOST === 'ethereal' &&
      !env.RESEND_API_KEY
    ) {
      console.log(
        'Preview URL: %s',
        nodemailer.getTestMessageUrl(info)
      );
    }

    return info;

  } catch (error) {
    if (env.NODE_ENV === 'test') {
      return {
        messageId: 'test-message-id',
      };
    }

    console.error(
      'Failed to send password reset email:',
      error.message
    );

    throw error;
  }
};