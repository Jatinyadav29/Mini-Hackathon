import { z } from "zod";
import { PASSWORD_MAX_BYTES } from "./auth.constants.js";

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email"));

const password = z
  .string()
  .min(8, "Use at least 8 characters")
  .refine((value) => Buffer.byteLength(value) <= PASSWORD_MAX_BYTES, "Password is too long");

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(50),
  email,
  password,
});

// No length rules on login: a wrong password is just "invalid credentials".
export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required").max(1024),
});

export type RegisterInput = z.output<typeof registerSchema>;
export type LoginInput = z.output<typeof loginSchema>;
