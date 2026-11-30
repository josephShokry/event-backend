import bcrypt from "bcrypt";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import { UserModel } from "../../models/user.model";
import { EventModel } from "../../models/event.model";
import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";
import type { SignInInput, SignUpInput } from "./auth.schema";

const googleClient = new OAuth2Client();
const passwordRounds = 12;

function createSession(userId: string) {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    expiresIn: "7d",
  });
}

function profile(user: { _id: unknown; name: string; email?: string | null }) {
  return {
    _id: String(user._id),
    name: user.name,
    email: user.email,
  };
}

async function sessionResponse(user: { _id: unknown; name: string; email?: string | null }) {
  if (user.email && env.LEGACY_EVENT_OWNER_EMAIL === user.email.toLowerCase()) {
    await EventModel.updateMany(
      { creatorId: null },
      { $set: { creatorId: user._id, visibility: "private" } },
    );
  }

  return {
    token: createSession(String(user._id)),
    user: profile(user),
  };
}

export async function signUp(input: SignUpInput) {
  const existing = await UserModel.findOne({ email: input.email });
  if (existing) {
    throw new AppError(409, "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, passwordRounds);
  const user = await UserModel.create({
    name: input.name,
    email: input.email,
    passwordHash,
  });

  return sessionResponse(user);
}

export async function signIn(input: SignInInput) {
  const user = await UserModel.findOne({ email: input.email }).select("+passwordHash");
  const validPassword = user?.passwordHash
    ? await bcrypt.compare(input.password, user.passwordHash)
    : false;

  if (!user || !validPassword) {
    throw new AppError(401, "Email or password is incorrect");
  }

  return sessionResponse(user);
}

export async function signInWithGoogle(credential: string) {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new AppError(503, "Google sign-in is not configured");
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    throw new AppError(401, "Google sign-in could not be verified");
  }

  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw new AppError(401, "Google did not provide a verified email address");
  }

  const email = payload.email.toLowerCase();
  const linkedUser = await UserModel.findOne({ googleSubject: payload.sub });
  if (linkedUser) {
    return sessionResponse(linkedUser);
  }

  const existingEmail = await UserModel.findOne({ email });
  if (existingEmail) {
    throw new AppError(
      409,
      "An account with this email already exists. Sign in with your password.",
    );
  }

  const user = await UserModel.create({
    name: payload.name?.trim() || email.split("@")[0],
    email,
    googleSubject: payload.sub,
  });

  return sessionResponse(user);
}

export async function getSessionUser(userId: string) {
  const user = await UserModel.findById(userId);
  if (!user) {
    throw new AppError(401, "Account no longer exists");
  }
  if (user.email && env.LEGACY_EVENT_OWNER_EMAIL === user.email.toLowerCase()) {
    await EventModel.updateMany(
      { creatorId: null },
      { $set: { creatorId: user._id, visibility: "private" } },
    );
  }
  return profile(user);
}
