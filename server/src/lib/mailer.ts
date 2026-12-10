import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

export interface Mail {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/** Sends one email. Rejects if it couldn't be handed to the mail server. */
export interface Mailer {
  send(mail: Mail): Promise<void>;
}

/** Real delivery through the SMTP server in `url` (nodemailer). */
export function createSmtpMailer(url: string, from: string): Mailer {
  const transport = nodemailer.createTransport(url);
  return {
    async send(mail) {
      await transport.sendMail({ from, ...mail });
    },
  };
}

/** Dev without SMTP: writes each email (links included) to the log instead of sending it. */
export function createLogMailer(): Mailer {
  return {
    async send({ to, subject, text }) {
      logger.info({ to, subject }, `email not sent (no SMTP_URL), its text:\n${text}`);
    },
  };
}

/** SMTP when `SMTP_URL` is set, the log otherwise (env.ts requires it in production). */
export function createMailer(): Mailer {
  return env.SMTP_URL ? createSmtpMailer(env.SMTP_URL, env.MAIL_FROM) : createLogMailer();
}
