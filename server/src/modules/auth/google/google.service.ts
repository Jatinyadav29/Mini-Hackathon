import { isDuplicateKeyError } from "../../../lib/db/mongoErrors.js";
import { USER_NAME_MAX } from "../../users/user.constants.js";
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

/** Why a Google sign-in is refused. Each is also the `?oauth_error=` value the sign-in page shows. */
export type GoogleRefusal = "email_unverified" | "account_conflict";

/** A sign-in refused for a known reason, as opposed to something going wrong. */
export class GoogleSignInRefused extends Error {
  constructor(readonly reason: GoogleRefusal) {
    super(`Google sign-in refused: ${reason}`);
  }
}

function displayName(profile: GoogleProfile, email: string) {
  const name = profile.name?.trim().slice(0, USER_NAME_MAX).trim();
  return name || email.split("@")[0]!.slice(0, USER_NAME_MAX);
}

function avatarOf(profile: GoogleProfile) {
  return profile.picture?.startsWith("https://") ? profile.picture : "";
}

/**
 * Adds Google to an account found by email. Google has just proven the address. If the account
 * never had, its password was set by whoever typed that address in, maybe not its owner
 * (account pre-hijacking), so that password and every session made with it are dropped.
 * The owner can add a password again with "Forgot password".
 *
 * Sessions are revoked first: if that fails nothing has changed, while the other order could
 * leave a linked account with the squatter still signed in. The update only applies to the
 * account as it was read (still unlinked, same `emailVerified`); null means it changed meanwhile.
 */
async function link(user: UserDocument, profile: GoogleProfile): Promise<UserDocument | null> {
  const takeOver = !user.emailVerified;
  if (takeOver) {
    await Promise.all([
      refreshTokens.revokeAllOf(user._id),
      emailTokens.revokeAll(user._id, "reset-password"),
      emailTokens.revokeAll(user._id, "verify-email"),
    ]);
  }
  return UserModel.findOneAndUpdate(
    { _id: user._id, googleId: { $exists: false }, emailVerified: user.emailVerified },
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
}

/** One pass: null when it lost a race with another write, and should look again. */
async function findLinkOrCreate(profile: GoogleProfile): Promise<UserDocument | null> {
  const known = await UserModel.findOne({ googleId: profile.id });
  if (known) return known;

  // Only a verified Google address may claim or create an account for that email.
  const email = profile.email?.trim().toLowerCase();
  if (!email || !profile.emailVerified) throw new GoogleSignInRefused("email_unverified");

  const byEmail = await UserModel.findOne({ email });
  if (byEmail) {
    if (byEmail.googleId) throw new GoogleSignInRefused("account_conflict");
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
    if (isDuplicateKeyError(error)) return null;
    throw error;
  }
}

/**
 * Signs in with Google (DECISIONS 057): the account already linked to this Google id, else the
 * account with this (Google-verified) email, now linked, else a new password-less account.
 * A pass that loses a race (double click, two tabs, an email confirmed meanwhile) looks again
 * once; a second loss means something keeps changing the account, so it gives up.
 */
export async function signInWithGoogle(profile: GoogleProfile): Promise<Session> {
  const user = (await findLinkOrCreate(profile)) ?? (await findLinkOrCreate(profile));
  if (!user) throw new Error("Google sign-in kept losing races on the same account");
  return startSession(user);
}
