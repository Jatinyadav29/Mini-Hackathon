import { Router } from "express";
import type { Mailer } from "../../lib/mailer.js";
import type { Limiter } from "../../middleware/rateLimit.js";
import { requireAuth } from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import { AUTH_RATE_LIMITS } from "./auth.constants.js";
import * as auth from "./auth.controller.js";
import { createAccountService } from "./account.service.js";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  tokenSchema,
} from "./auth.schema.js";

/** Limiters run before validation, so malformed requests count too. */
export function createAuthRouter(limit: Limiter, mailer: Mailer) {
  const router = Router();
  const account = auth.createAccountHandlers(createAccountService(mailer));

  router.post(
    "/register",
    limit("auth-register", AUTH_RATE_LIMITS.register),
    validate({ body: registerSchema }),
    account.register,
  );
  router.post(
    "/login",
    limit("auth-login", AUTH_RATE_LIMITS.login),
    validate({ body: loginSchema }),
    auth.login,
  );
  router.post("/refresh", limit("auth-refresh", AUTH_RATE_LIMITS.refresh), auth.refresh);
  router.post("/logout", auth.logout);
  router.get("/me", requireAuth, auth.me);

  // Email verification and password reset (DECISIONS 056).
  router.post(
    "/resend-verification",
    limit("auth-resend-verification", AUTH_RATE_LIMITS.resendVerification),
    requireAuth,
    account.resendVerification,
  );
  router.post(
    "/verify-email",
    limit("auth-verify-email", AUTH_RATE_LIMITS.verifyEmail),
    validate({ body: tokenSchema }),
    account.verifyEmail,
  );
  router.post(
    "/forgot-password",
    limit("auth-forgot-password", AUTH_RATE_LIMITS.forgotPassword),
    validate({ body: forgotPasswordSchema }),
    account.forgotPassword,
  );
  router.post(
    "/reset-password",
    limit("auth-reset-password", AUTH_RATE_LIMITS.resetPassword),
    validate({ body: resetPasswordSchema }),
    account.resetPassword,
  );

  return router;
}
