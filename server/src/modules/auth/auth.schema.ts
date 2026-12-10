import { z } from "zod";
import { PASSWORD_MAX_BYTES } from "./auth.constants.js";
import { USER_NAME_MAX } from "../users/user.constants.js";

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email"));

const password = z
  .string()
  .min(8, "Use at least 8 characters")
  .refine((value) => Buffer.byteLength(value) <= PASSWORD_MAX_BYTES, "Password is too long");

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(USER_NAME_MAX),
  email,
  password,
});

// No length rules on login: a wrong password is just "invalid credentials".
export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required").max(1024),
});

/** An emailed token: 32 random bytes, base64url. Anything else can't be one. */
const token = z.string().regex(/^[A-Za-z0-9_-]{43}$/, "Invalid token");

export const tokenSchema = z.object({ token });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({ token, password });

export type RegisterInput = z.output<typeof registerSchema>;
export type LoginInput = z.output<typeof loginSchema>;
export type TokenInput = z.output<typeof tokenSchema>;
export type ForgotPasswordInput = z.output<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.output<typeof resetPasswordSchema>;
