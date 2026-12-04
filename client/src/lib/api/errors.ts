import { isAxiosError } from "axios";
import type { ApiErrorBody } from "@/types";

export interface ApiError {
  /** HTTP status, absent when no response arrived. */
  status?: number;
  /** Server error code (`EMAIL_TAKEN`, `RATE_LIMITED`…), or `NETWORK_ERROR` / `UNKNOWN_ERROR`. */
  code: string;
  message: string;
  details?: unknown;
}

function isApiErrorBody(body: unknown): body is ApiErrorBody {
  const error = (body as ApiErrorBody | null)?.error;
  return typeof error?.code === "string" && typeof error.message === "string";
}

/** Normalises anything thrown by an `api` call into one shape the UI can show. */
export function getApiError(error: unknown): ApiError {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const body: unknown = error.response?.data;
    if (isApiErrorBody(body)) {
      const { code, message, details } = body.error;
      return { status, code, message, details };
    }
    if (!error.response) {
      return { code: "NETWORK_ERROR", message: "Can't reach the server. Check your connection." };
    }
    return { status, code: "UNKNOWN_ERROR", message: "Something went wrong. Please try again." };
  }
  return { code: "UNKNOWN_ERROR", message: "Something went wrong. Please try again." };
}
