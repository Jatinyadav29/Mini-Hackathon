import bcrypt from "bcrypt";
import { logger } from "../../config/logger.js";
import { AppError } from "../../lib/AppError.js";
import type { Mailer } from "../../lib/mailer.js";
import { UserModel, type UserDocument } from "../users/user.model.js";
import type { ForgotPasswordInput, ResetPasswordInput } from "./auth.schema.js";
import { BCRYPT_ROUNDS, getUser, startSession, type Session } from "./auth.service.js";
import { resetPasswordMail, verifyEmailMail } from "./authEmails.js";
import * as emailTokens from "./emailTokens.js";
import * as refreshTokens from "./refreshTokens.js";

/** Email verification and password reset: the parts of auth that send mail (DECISIONS 056). */
export type AccountService = ReturnType<typeof createAccountService>;

export function createAccountService(mailer: Mailer) {
  /** Sends the confirm-email link. False if the cooldown held it back. */
  async function sendVerification(user: UserDocument): Promise<boolean> {
    const token = await emailTokens.issue(user._id, "verify-email");
    if (!token) return false;
    await mailer.send(verifyEmailMail(user, token));
    return true;
  }

  /** For new accounts: never fails the sign-up, a lost email can be resent. */
  function sendVerificationInBackground(user: UserDocument) {
    sendVerification(user).catch((err: unknown) =>
      logger.error({ err, user: user.id }, "could not send the verification email"),
    );
  }

  /** The signed-in user asks for the link again. */
  async function resendVerification(userId: string) {
    const user = await getUser(userId);
    if (user.emailVerified) {
      throw new AppError(409, "EMAIL_ALREADY_VERIFIED", "Your email is already confirmed");
    }
    try {
      await sendVerification(user);
    } catch (err) {
      logger.error({ err, user: user.id }, "could not send the verification email");
      throw new AppError(503, "MAIL_UNAVAILABLE", "Couldn't send the email, try again later");
    }
  }

  async function verifyEmail(token: string) {
    const userId = await emailTokens.consume(token, "verify-email");
    await UserModel.updateOne({ _id: userId }, { emailVerified: true });
  }

  /**
   * Runs after the response went out, so the answer and its timing are the same whether or not
   * the email has an account (no account enumeration). Failures are only logged.
   */
  function forgotPassword({ email }: ForgotPasswordInput) {
    void (async () => {
      const user = await UserModel.findOne({ email });
      if (!user) return;
      const token = await emailTokens.issue(user._id, "reset-password");
      if (token) await mailer.send(resetPasswordMail(user, token));
    })().catch((err: unknown) => logger.error({ err }, "could not send the password reset email"));
  }

  /**
   * Sets the new password, signs out every other session and signs this one in. Opening the link
   * proves the address too, so it also marks the email verified (and lets a Google-only account
   * add a password).
   */
  async function resetPassword({ token, password }: ResetPasswordInput): Promise<Session> {
    const userId = await emailTokens.consume(token, "reset-password");
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await UserModel.findByIdAndUpdate(
      userId,
      { passwordHash, emailVerified: true },
      { returnDocument: "after" },
    );
    if (!user) {
      throw new AppError(400, "EMAIL_TOKEN_INVALID", "This link is invalid or has expired");
    }
    await Promise.all([
      refreshTokens.revokeAllOf(user._id),
      emailTokens.revokeAll(user._id, "reset-password"),
      emailTokens.revokeAll(user._id, "verify-email"),
    ]);
    return startSession(user);
  }

  return {
    sendVerificationInBackground,
    resendVerification,
    verifyEmail,
    forgotPassword,
    resetPassword,
  };
}
