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
