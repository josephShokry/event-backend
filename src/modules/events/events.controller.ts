import type { RequestHandler } from "express";
import * as service from "./events.service";
import type { CreateEventInput, CreateInstanceInput } from "./events.schema";

export const create: RequestHandler = async (req, res) => {
  res.status(201).json(await service.createEvent(req.authUserId!, req.body as CreateEventInput));
};

export const update: RequestHandler = async (req, res) => {
  res.json(await service.updateEvent(req.authUserId!, String(req.params.id), req.body as CreateEventInput));
};

export const remove: RequestHandler = async (req, res) => {
  await service.deleteEvent(req.authUserId!, String(req.params.id));
  res.status(204).send();
};

export const createInstance: RequestHandler = async (req, res) => {
  res.status(201).json(await service.createInstance(req.authUserId!, String(req.params.id), req.body as CreateInstanceInput));
};

export const registerUsers: RequestHandler = async (req, res) => {
  res.json(await service.addUsers(req.authUserId!, String(req.params.id), String(req.params.instanceId), req.body.userIds as string[], "registeredUserIds"));
};

export const attendUsers: RequestHandler = async (req, res) => {
  res.json(await service.addUsers(req.authUserId!, String(req.params.id), String(req.params.instanceId), req.body.userIds as string[], "attendanceUserIds"));
};

export const list: RequestHandler = async (req, res) => {
  res.json(await service.listEvents(req.authUserId!));
};

export const listPublic: RequestHandler = async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const from = typeof req.query.from === "string" ? new Date(req.query.from) : undefined;
  res.json(await service.listPublicEvents(q, from));
};

export const getOne: RequestHandler = async (req, res) => {
  res.json(await service.getEvent(String(req.params.id), req.authUserId));
};

export const join: RequestHandler = async (req, res) => {
  res.status(201).json(await service.joinEvent(req.authUserId!, String(req.params.id), String(req.params.instanceId)));
};
