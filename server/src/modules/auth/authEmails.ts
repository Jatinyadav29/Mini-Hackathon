import { env } from "../../config/env.js";
import type { Mail } from "../../lib/mailer.js";

/** The two account emails. Plain text first; the HTML is the same words with a button. */

const APP_NAME = "Squad Draft Studio";

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char,
  );

/** A page of the web app with `?token=`, where the link lands. */
export function appLink(path: string, token: string) {
  const url = new URL(path, env.CLIENT_ORIGIN);
  url.searchParams.set("token", token);
  return url.toString();
}

interface Content {
  to: string;
  name: string;
  subject: string;
  lead: string;
  action: string;
  link: string;
  footnote: string;
}

function compose({ to, name, subject, lead, action, link, footnote }: Content): Mail {
  const text = [
    `Hi ${name},`,
    "",
    lead,
    "",
    `${action}: ${link}`,
    "",
    footnote,
    "",
    `— ${APP_NAME}`,
  ].join("\n");

  const html = `<!doctype html>
<html><body style="margin:0;padding:24px;background:#060a16;font-family:Arial,Helvetica,sans-serif;color:#e6e9ef">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#0c1428;border-radius:12px;padding:32px">
<tr><td style="font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#d4ff3a">${APP_NAME}</td></tr>
<tr><td style="padding-top:16px;font-size:16px;line-height:24px">Hi ${escapeHtml(name)},</td></tr>
<tr><td style="padding-top:12px;font-size:16px;line-height:24px">${escapeHtml(lead)}</td></tr>
<tr><td style="padding-top:24px"><a href="${escapeHtml(link)}" style="display:inline-block;background:#d4ff3a;color:#060a16;font-weight:bold;text-decoration:none;padding:12px 24px;border-radius:8px">${escapeHtml(action)}</a></td></tr>
<tr><td style="padding-top:24px;font-size:13px;line-height:20px;color:#8a93a6">${escapeHtml(footnote)}<br><br>Or paste this link into your browser:<br><span style="word-break:break-all">${escapeHtml(link)}</span></td></tr>
</table></td></tr></table>
</body></html>`;

  return { to, subject, text, html };
}

export function verifyEmailMail(user: { name: string; email: string }, token: string): Mail {
  return compose({
    to: user.email,
    name: user.name,
    subject: `Confirm your email for ${APP_NAME}`,
    lead: "Confirm this is your email address, so you can get back into your account if you ever lose your password.",
    action: "Confirm email",
    link: appLink("/verify-email", token),
    footnote: "The link works for 24 hours. If you didn't create an account, ignore this email.",
  });
}

export function resetPasswordMail(user: { name: string; email: string }, token: string): Mail {
  return compose({
    to: user.email,
    name: user.name,
    subject: `Reset your ${APP_NAME} password`,
    lead: "Someone (hopefully you) asked to reset the password for this account.",
    action: "Choose a new password",
    link: appLink("/reset-password", token),
    footnote:
      "The link works for 1 hour and only once. If you didn't ask for this, ignore this email: your password stays the same.",
  });
}
