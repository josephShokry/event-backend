import type { RequestHandler } from "express";
import * as service from "./events.service";
import type { CreateEventInput, CreateInstanceInput } from "./events.schema";

export const create: RequestHandler = async (req, res) => res.status(201).json(await service.createEvent(req.body as CreateEventInput));
export const createInstance: RequestHandler = async (req, res) => res.status(201).json(await service.createInstance(String(req.params.id), req.body as CreateInstanceInput));
export const registerUsers: RequestHandler = async (req, res) => {
  res.json(await service.addUsers(String(req.params.id), String(req.params.instanceId), req.body.userIds as string[], "registeredUserIds"));
};
export const attendUsers: RequestHandler = async (req, res) => {
  res.json(await service.addUsers(String(req.params.id), String(req.params.instanceId), req.body.userIds as string[], "attendanceUserIds"));
};
export const list: RequestHandler = async (_req, res) => res.json(await service.listEvents());
export const getOne: RequestHandler = async (req, res) => res.json(await service.getEvent(String(req.params.id)));
