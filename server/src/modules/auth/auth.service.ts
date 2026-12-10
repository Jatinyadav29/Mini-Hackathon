import bcrypt from "bcrypt";
import type { Types } from "mongoose";
import { env } from "../../config/env.js";
import { AppError } from "../../lib/AppError.js";
import { isDuplicateKeyError } from "../../lib/db/mongoErrors.js";
import { UserModel, type UserDocument } from "../users/user.model.js";
import { signAccessToken } from "./accessToken.js";
import type { LoginInput, RegisterInput } from "./auth.schema.js";
import * as refreshTokens from "./refreshTokens.js";

export const BCRYPT_ROUNDS = env.NODE_ENV === "test" ? 4 : 12;
// Compared against when the email doesn't exist, so both failures take the same time.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_ROUNDS);

export interface Session {
  user: UserDocument;
  accessToken: string;
  refreshToken: refreshTokens.IssuedRefreshToken;
}

/** The one place a missing (deleted) user becomes an error, for refresh and /me alike. */
async function requireUser(userId: string | Types.ObjectId): Promise<UserDocument> {
  const user = await UserModel.findById(userId);
  if (!user) throw new AppError(401, "USER_NOT_FOUND", "User does not exist");
  return user;
}

export async function startSession(user: UserDocument, family?: string): Promise<Session> {
  const refreshToken = await refreshTokens.issue(user._id, family);
  return { user, accessToken: signAccessToken(user.id), refreshToken };
}

export async function register(input: RegisterInput): Promise<Session> {
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const user = await UserModel.create({ name: input.name, email: input.email, passwordHash }).catch(
    (error: unknown) => {
      if (isDuplicateKeyError(error)) {
        throw new AppError(409, "EMAIL_TAKEN", "An account with this email already exists");
      }
      throw error;
    },
  );
  return startSession(user);
}

export async function login(input: LoginInput): Promise<Session> {
  const user = await UserModel.findOne({ email: input.email }).select("+passwordHash");
  const matches = await bcrypt.compare(input.password, user?.passwordHash ?? DUMMY_HASH);
  // Google-only accounts have no passwordHash and can't log in with a password.
  if (!user?.passwordHash || !matches) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Email or password is incorrect");
  }
  return startSession(user);
}

/** Rotates the refresh token: spends the presented one and issues its replacement in the same family. */
export async function refresh(raw: string | undefined): Promise<Session> {
  if (!raw) throw AppError.unauthorized("No refresh token");
  const { user: userId, family } = await refreshTokens.consume(raw);

  // consume() already spent the token, so there's nothing to revoke if the user is gone.
  return startSession(await requireUser(userId), family);
}

/** Always succeeds: logging out without (or with an unknown) token is a no-op. */
export async function logout(raw: string | undefined) {
  if (raw) await refreshTokens.revokeFamilyOf(raw);
}

export const getUser = requireUser;
