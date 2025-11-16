import { Injectable, InternalServerErrorException } from '@nestjs/common';
import nodemailer, { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: Transporter;

  constructor() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !port || !user || !pass) {
      throw new Error('SMTP environment variables missing');
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }

  async sendVerificationEmail(to: string, verifyLink: string) {
    const from = process.env.EMAIL_FROM || process.env.SMTP_USER;

    try {
      await this.transporter.sendMail({
        from,
        to,
        subject: 'Verify your email - SAIG - Board Game',
        html: `
          <h2>Please verify your email</h2>
          <p>Click the link below to verify your email address:</p>
          <a href="${verifyLink}">${verifyLink}</a>
          <p>This link expires in 5 minutes.</p>
        `,
      });
      console.log(`Verification email sent to ${to}`);
    } catch (err) {
      console.error('Failed to send verification email:', err);
      throw new InternalServerErrorException('Failed to send verification email');
    }
  }
}
