import nodemailer from 'nodemailer';
import env from './env.js';

let transporter = null;

export const getEmailTransporter = async () => {
  if (transporter) return transporter;

  if (env.NODE_ENV === 'test') {
    // Use stream transport for automated tests
    transporter = nodemailer.createTransport({
      streamTransport: true,
      newline: 'unix',
      buffer: true,
    });

  } else if (env.EMAIL_HOST === 'ethereal') {
    // Ethereal for local development
    // Emails are captured for preview instead of being delivered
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
    // Production SMTP configuration
    // Supports alternative SMTP ports for hosting platforms
    // such as Render Free

    const securePorts = [465, 2465];
    const useImplicitTLS = securePorts.includes(env.EMAIL_PORT);

    transporter = nodemailer.createTransport({
      host: env.EMAIL_HOST,
      port: env.EMAIL_PORT,

      // Use implicit TLS for ports 465 and 2465.
      // Other SMTP ports use STARTTLS.
      secure: useImplicitTLS,

      // Require STARTTLS when implicit TLS is not enabled.
      requireTLS: !useImplicitTLS,

      auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASS,
      },

      // Prevent connections from hanging indefinitely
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
  const transporter = await getEmailTransporter();

  const verificationUrl =
    `${env.CLIENT_URL}/verify-email?token=${encodeURIComponent(token)}`;

  try {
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

    // Show preview URL only when using Ethereal
    // in local development
    if (
      env.NODE_ENV === 'development' &&
      env.EMAIL_HOST === 'ethereal'
    ) {
      console.log(
        'Verification Email Preview URL: %s',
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
  const transporter = await getEmailTransporter();

  const resetUrl =
    `${env.CLIENT_URL}/reset-password?token=${encodeURIComponent(token)}`;

  try {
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

    // Show preview URL only in local development
    if (
      env.NODE_ENV === 'development' &&
      env.EMAIL_HOST === 'ethereal'
    ) {
      console.log(
        'Password Reset Email Preview URL: %s',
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
