import { api } from "@/lib/api";
import type { ApiSuccess, Session, User } from "@/types";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
}

export async function login(input: LoginInput) {
  const { data } = await api.post<ApiSuccess<Session>>("/auth/login", input);
  return data.data;
}

export async function register(input: RegisterInput) {
  const { data } = await api.post<ApiSuccess<Session>>("/auth/register", input);
  return data.data;
}

export async function logout() {
  await api.post("/auth/logout");
}

export async function fetchMe() {
  const { data } = await api.get<ApiSuccess<{ user: User }>>("/auth/me");
  return data.data.user;
}

/** Spends the token from a confirm-email link. */
export async function verifyEmail(token: string) {
  await api.post("/auth/verify-email", { token });
}

/** Emails the signed-in user a new confirm link (at most one a minute is actually sent). */
export async function resendVerification() {
  await api.post("/auth/resend-verification");
}

/** Always resolves (202), whether or not the email has an account. */
export async function forgotPassword(email: string) {
  await api.post("/auth/forgot-password", { email });
}

export interface ResetPasswordInput {
  token: string;
  password: string;
}

/** Sets the new password and returns a fresh session (every other session is signed out). */
export async function resetPassword(input: ResetPasswordInput) {
  const { data } = await api.post<ApiSuccess<Session>>("/auth/reset-password", input);
  return data.data;
}

/** Which sign-in methods the API has turned on (Google needs an OAuth client). */
export async function fetchAuthProviders() {
  const { data } = await api.get<ApiSuccess<{ google: boolean }>>("/auth/providers");
  return data.data;
}
