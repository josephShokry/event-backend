import jwt, { type JwtPayload } from "jsonwebtoken";
import type { RequestHandler } from "express";
import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";

declare global {
  namespace Express {
    interface Request {
      authUserId?: string;
    }
  }
}

export const authenticate: RequestHandler = (req, _res, next) => {
  const authorization = req.header("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

  if (!token) {
    throw new AppError(401, "Sign in to continue");
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    if (typeof payload.sub !== "string") {
      throw new AppError(401, "Invalid session");
    }

    req.authUserId = payload.sub;
    next();
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(401, "Session expired. Sign in again.");
  }
};

export const optionalAuthenticate: RequestHandler = (req, res, next) => {
  if (!req.header("authorization")) return next();
  return authenticate(req, res, next);
};
