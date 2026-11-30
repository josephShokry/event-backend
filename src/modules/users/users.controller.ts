import type { RequestHandler } from "express";
import type { UserInput } from "./users.schema";
import * as service from "./users.service";

export const create: RequestHandler = async (req, res) => {
  res.status(201).json(await service.createUser(req.authUserId!, req.body as UserInput));
};
export const list: RequestHandler = async (req, res) => {
  res.json(await service.listUsers(req.authUserId!));
};
export const getOne: RequestHandler = async (req, res) => {
  res.json(await service.getUser(req.authUserId!, String(req.params.id)));
};
export const update: RequestHandler = async (req, res) => {
  res.json(await service.updateUser(req.authUserId!, String(req.params.id), req.body as UserInput));
};
export const remove: RequestHandler = async (req, res) => {
  await service.deleteUser(req.authUserId!, String(req.params.id));
  res.status(204).send();
};
