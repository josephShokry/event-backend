import type { RequestHandler } from "express";
import * as service from "./auth.service";
import type { SignInInput, SignUpInput } from "./auth.schema";

export const signUp: RequestHandler = async (req, res) => {
  res.status(201).json(await service.signUp(req.body as SignUpInput));
};

export const signIn: RequestHandler = async (req, res) => {
  res.json(await service.signIn(req.body as SignInInput));
};

export const signInWithGoogle: RequestHandler = async (req, res) => {
  res.json(await service.signInWithGoogle(String(req.body.credential)));
};

export const me: RequestHandler = async (req, res) => {
  res.json(await service.getSessionUser(req.authUserId!));
};
