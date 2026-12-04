import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { describe, expect, it } from "vitest";
import { getApiError, getFieldErrors } from "./errors";

const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig;
const failed = (status: number, data: unknown) =>
  new AxiosError("failed", "ERR_BAD_REQUEST", config, null, {
    status,
    data,
    statusText: "",
    headers: {},
    config,
  });

describe("getApiError", () => {
  it("reads the API's error body", () => {
    const body = {
      error: { code: "RATE_LIMITED", message: "Slow down", details: { retryAfter: 60 } },
    };
    expect(getApiError(failed(429, body))).toEqual({
      status: 429,
      code: "RATE_LIMITED",
      message: "Slow down",
      details: { retryAfter: 60 },
    });
  });

  it("handles responses that aren't from the API, network errors and non-axios errors", () => {
    expect(getApiError(failed(502, "<html>Bad Gateway</html>"))).toMatchObject({
      status: 502,
      code: "UNKNOWN_ERROR",
    });
    expect(getApiError(new AxiosError("Network Error", "ERR_NETWORK", config))).toMatchObject({
      code: "NETWORK_ERROR",
    });
    expect(getApiError(new Error("boom"))).toMatchObject({ code: "UNKNOWN_ERROR" });
  });
});

describe("getFieldErrors", () => {
  it("keys validation issues by field, first message wins", () => {
    const details = [
      { path: "body.email", message: "Enter a valid email" },
      { path: "body.password", message: "Use at least 8 characters" },
      { path: "body.password", message: "Password is too long" },
      { path: 42, message: "ignored" },
    ];
    expect(
      getFieldErrors({ status: 400, code: "VALIDATION_ERROR", message: "x", details }),
    ).toEqual({
      email: "Enter a valid email",
      password: "Use at least 8 characters",
    });
  });

  it("is empty for other errors", () => {
    expect(getFieldErrors({ code: "EMAIL_TAKEN", message: "x", details: [] })).toEqual({});
    expect(getFieldErrors({ code: "VALIDATION_ERROR", message: "x" })).toEqual({});
  });
});
