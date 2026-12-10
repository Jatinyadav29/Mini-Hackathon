import type { Mail, Mailer } from "../../src/lib/mailer.js";

/** A mailer that keeps what it was given, plus helpers to read the link out of an email. */
export function createOutbox() {
  const sent: Mail[] = [];
  let failing = false;

  const mailer: Mailer = {
    async send(mail) {
      if (failing) throw new Error("SMTP down");
      sent.push(mail);
    },
  };

  return {
    mailer,
    sent,
    /** Makes every later send reject, like an unreachable SMTP server. */
    fail(value = true) {
      failing = value;
    },
    clear() {
      sent.length = 0;
    },
  };
}

/** The `?token=` of the app link in an email's text. */
export function tokenOf(mail: Mail): string {
  const match = /[?&]token=([A-Za-z0-9_-]+)/.exec(mail.text);
  if (!match) throw new Error(`no token link in: ${mail.text}`);
  return match[1]!;
}
