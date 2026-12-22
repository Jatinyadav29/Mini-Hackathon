import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../../lib/AppError.js";
import { ACCESS_TOKEN_TTL } from "./auth.constants.js";

const ALGORITHM = "HS256";
export const ACCESS_TOKEN_ISSUER = "squad-draft-api";

export function signAccessToken(userId: string) {
  return jwt.sign({}, env.JWT_ACCESS_SECRET, {
    algorithm: ALGORITHM,
    issuer: ACCESS_TOKEN_ISSUER,
    subject: userId,
    expiresIn: ACCESS_TOKEN_TTL,
  });
}

/** Returns the verified user id and expiration time, or throws 401 `TOKEN_EXPIRED` / `UNAUTHORIZED`. */
export function verifyAccessToken(token: string) {
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      algorithms: [ALGORITHM],
      issuer: ACCESS_TOKEN_ISSUER,
    });
    if (typeof payload === "string" || !payload.sub || !payload.exp) throw new Error("no subject");
    return { userId: payload.sub, expires: payload.exp * 1000 };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError(401, "TOKEN_EXPIRED", "Access token expired");
    }
    throw AppError.unauthorized("Invalid access token");
  }
}
