import { Injectable } from '@nestjs/common';
import nodemailer from 'nodemailer';

export type SendEmailInput = {
  to: string;
  subject: string;
  text: string;
};

@Injectable()
export class EmailService {
  private readonly transporter = this.createTransporter();

  async send(input: SendEmailInput): Promise<void> {
    if (!this.transporter) return;

    await this.transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: input.to,
      subject: input.subject,
      text: input.text
    });
  }

  private createTransporter() {
    const host = process.env.SMTP_HOST;
    const portRaw = process.env.SMTP_PORT;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.SMTP_FROM;

    if (!host || !portRaw || !user || !pass || !from) return null;

    const port = Number(portRaw);
    const secure = port === 465;

    return nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass }
    });
  }
}

