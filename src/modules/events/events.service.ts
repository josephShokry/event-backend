import { Types } from "mongoose";
import { EventModel } from "../../models/event.model";
import { UserModel } from "../../models/user.model";
import { AppError } from "../../utils/AppError";
import type { CreateEventInput, CreateInstanceInput } from "./events.schema";

export async function createEvent(input: CreateEventInput) {
  return EventModel.create(input);
}
export async function createInstance(eventId: string, input: CreateInstanceInput) {
  const event = await EventModel.findById(eventId);
  if (!event) throw new AppError(404, "Event not found");
  event.instances.push({ date: input.date, registeredUserIds: [], attendanceUserIds: [] });
  return event.save();
}
export async function listEvents() {
  return EventModel.find().sort({ createdAt: -1 });
}
export async function getEvent(id: string) {
  const event = await EventModel.findById(id);
  if (!event) throw new AppError(404, "Event not found");
  return event;
}

export async function addUsers(eventId: string, instanceId: string, userIds: string[], list: "registeredUserIds" | "attendanceUserIds") {
  const event = await EventModel.findById(eventId);
  if (!event) throw new AppError(404, "Event not found");
  const instance = event.instances.id(instanceId);
  if (!instance) throw new AppError(404, "Event instance not found");

  const uniqueIds = [...new Set(userIds)];
  const count = await UserModel.countDocuments({ _id: { $in: uniqueIds.map((id) => new Types.ObjectId(id)) } });
  if (count !== uniqueIds.length) throw new AppError(400, "One or more users were not found");

  const existing = new Set(instance[list].map((id) => id.toString()));
  for (const id of uniqueIds) if (!existing.has(id)) instance[list].push(new Types.ObjectId(id));
  return event.save();
}
