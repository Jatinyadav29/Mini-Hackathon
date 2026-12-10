import { AppError } from "../../../lib/AppError.js";
import { isDuplicateKeyError } from "../../../lib/db/mongoErrors.js";
import { UserModel, type UserDocument } from "../../users/user.model.js";
import { startSession, type Session } from "../auth.service.js";
import * as emailTokens from "../emailTokens.js";
import * as refreshTokens from "../refreshTokens.js";

/** The parts of Google's OpenID profile we use. */
export interface GoogleProfile {
  /** Google's stable account id (`sub`). */
  id: string;
  email?: string;
  emailVerified: boolean;
  name?: string;
  picture?: string;
}

/** Codes a Google sign-in can fail with. The callback turns them into `?oauth_error=` values. */
export const GOOGLE_ERRORS = {
  emailUnverified: "GOOGLE_EMAIL_UNVERIFIED",
  linkedElsewhere: "GOOGLE_ACCOUNT_CONFLICT",
} as const;

const NAME_MAX = 50;

function displayName(profile: GoogleProfile, email: string) {
  const name = profile.name?.trim().slice(0, NAME_MAX).trim();
  return name || email.split("@")[0]!.slice(0, NAME_MAX);
}

function avatarOf(profile: GoogleProfile) {
  return profile.picture?.startsWith("https://") ? profile.picture : "";
}

/**
 * Adds Google to an account found by email. Google has just proven the address. If the account
 * never had, its password was set by whoever typed that address in, maybe not its owner
 * (account pre-hijacking), so that password and every session made with it are dropped.
 * The owner can add a password again with "Forgot password".
 */
async function link(user: UserDocument, profile: GoogleProfile): Promise<UserDocument> {
  const takeOver = !user.emailVerified;
  const updated = await UserModel.findOneAndUpdate(
    { _id: user._id, googleId: { $exists: false } },
    {
      $set: {
        googleId: profile.id,
        emailVerified: true,
        ...(user.avatar ? {} : { avatar: avatarOf(profile) }),
      },
      ...(takeOver ? { $unset: { passwordHash: 1 } } : {}),
    },
    { returnDocument: "after" },
  );
  // Another Google account got linked in the meantime.
  if (!updated) throw conflict();
  if (takeOver) {
    await Promise.all([
      refreshTokens.revokeAllOf(user._id),
      emailTokens.revokeAll(user._id, "reset-password"),
      emailTokens.revokeAll(user._id, "verify-email"),
    ]);
  }
  return updated;
}

function conflict() {
  return new AppError(
    409,
    GOOGLE_ERRORS.linkedElsewhere,
    "This email's account is already linked to a different Google account",
  );
}

async function findOrCreate(profile: GoogleProfile, retried = false): Promise<UserDocument> {
  const known = await UserModel.findOne({ googleId: profile.id });
  if (known) return known;

  // Only a verified Google address may claim or create an account for that email.
  const email = profile.email?.trim().toLowerCase();
  if (!email || !profile.emailVerified) {
    throw new AppError(
      403,
      GOOGLE_ERRORS.emailUnverified,
      "Your Google account's email address isn't verified",
    );
  }

  const byEmail = await UserModel.findOne({ email });
  if (byEmail) {
    if (byEmail.googleId) throw conflict();
    return link(byEmail, profile);
  }

  try {
    return await UserModel.create({
      name: displayName(profile, email),
      email,
      googleId: profile.id,
      avatar: avatarOf(profile),
      emailVerified: true,
    });
  } catch (error) {
    // Two callbacks raced (double click, two tabs): the other one created it, so look again.
    if (isDuplicateKeyError(error) && !retried) return findOrCreate(profile, true);
    throw error;
  }
}

/**
 * Signs in with Google (DECISIONS 057): the account already linked to this Google id, else the
 * account with this (Google-verified) email, now linked, else a new password-less account.
 */
export async function signInWithGoogle(profile: GoogleProfile): Promise<Session> {
  return startSession(await findOrCreate(profile));
}
