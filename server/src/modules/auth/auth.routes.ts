import { Router } from "express";
import type { Limiter } from "../../middleware/rateLimit.js";
import { requireAuth } from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import { AUTH_RATE_LIMITS } from "./auth.constants.js";
import * as auth from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.schema.js";

/** Limiters run before validation, so malformed requests count too. */
export function createAuthRouter(limit: Limiter) {
  const router = Router();

  router.post(
    "/register",
    limit("auth-register", AUTH_RATE_LIMITS.register),
    validate({ body: registerSchema }),
    auth.register,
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

  return router;
}
