import { Types } from "mongoose";
import { EventModel } from "../../models/event.model";
import { UserModel } from "../../models/user.model";
import { AppError } from "../../utils/AppError";
import type { CreateEventInput, CreateInstanceInput } from "./events.schema";

function requireOwner(event: { creatorId?: Types.ObjectId | null }, userId: string) {
  if (!event.creatorId || event.creatorId.toString() !== userId) {
    throw new AppError(404, "Event not found");
  }
}

function publicEvent(event: any, from = new Date()) {
  return {
    _id: String(event._id),
    name: event.name,
    details: event.details,
    visibility: event.visibility,
    instances: event.instances
      .filter((instance: any) => new Date(instance.date) >= from)
      .map((instance: any) => ({
        _id: String(instance._id),
        date: instance.date,
        registeredCount: instance.registeredUserIds.length,
      })),
  };
}

export async function createEvent(ownerId: string, input: CreateEventInput) {
  return EventModel.create({ ...input, creatorId: new Types.ObjectId(ownerId) });
}

export async function updateEvent(ownerId: string, eventId: string, input: CreateEventInput) {
  const event = await EventModel.findById(eventId);
  if (!event) throw new AppError(404, "Event not found");
  requireOwner(event, ownerId);
  event.name = input.name;
  event.details = input.details;
  event.visibility = input.visibility;
  return event.save();
}

export async function deleteEvent(ownerId: string, eventId: string) {
  const event = await EventModel.findById(eventId);
  if (!event) throw new AppError(404, "Event not found");
  requireOwner(event, ownerId);
  await event.deleteOne();
}

export async function createInstance(ownerId: string, eventId: string, input: CreateInstanceInput) {
  const event = await EventModel.findById(eventId);
  if (!event) throw new AppError(404, "Event not found");
  requireOwner(event, ownerId);
  event.instances.push({ date: input.date, registeredUserIds: [], attendanceUserIds: [] });
  return event.save();
}

export async function listEvents(ownerId: string) {
  return EventModel.find({ creatorId: ownerId }).sort({ createdAt: -1 });
}

export async function listPublicEvents(query: string | undefined, from: Date | undefined) {
  const search = query?.trim();
  const today = new Date();
  const startDate = from && from > today ? from : today;
  const match = search ? { name: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } } : {};
  const events = await EventModel.find({ visibility: "public", ...match }).sort({ createdAt: -1 });
  const upcoming = events.map((event) => publicEvent(event, startDate))
    .filter((event) => event.instances.length > 0);
  return upcoming;
}

export async function getEvent(id: string, userId?: string) {
  const event = await EventModel.findById(id);
  if (!event) throw new AppError(404, "Event not found");
  if (userId && event.creatorId?.toString() === userId) return event;
  if (event.visibility === "public") return publicEvent(event);
  throw new AppError(404, "Event not found");
}

export async function joinEvent(userId: string, eventId: string, instanceId: string) {
  const event = await EventModel.findOne({ _id: eventId, visibility: "public" });
  if (!event) throw new AppError(404, "Public event not found");
  const instance = event.instances.id(instanceId);
  if (!instance || instance.date < new Date()) throw new AppError(404, "Upcoming event instance not found");
  const userObjectId = new Types.ObjectId(userId);
  if (!instance.registeredUserIds.some((id) => id.toString() === userId)) {
    instance.registeredUserIds.push(userObjectId);
    await event.save();
  }
  return { eventId, instanceId, registered: true };
}

export async function addUsers(
  ownerId: string,
  eventId: string,
  instanceId: string,
  userIds: string[],
  list: "registeredUserIds" | "attendanceUserIds",
) {
  const event = await EventModel.findById(eventId);
  if (!event) throw new AppError(404, "Event not found");
  requireOwner(event, ownerId);
  const instance = event.instances.id(instanceId);
  if (!instance) throw new AppError(404, "Event instance not found");

  const uniqueIds = [...new Set(userIds)];
  const count = await UserModel.countDocuments({ _id: { $in: uniqueIds.map((id) => new Types.ObjectId(id)) } });
  if (count !== uniqueIds.length) throw new AppError(400, "One or more users were not found");

  const existing = new Set(instance[list].map((id) => id.toString()));
  for (const id of uniqueIds) if (!existing.has(id)) instance[list].push(new Types.ObjectId(id));
  return event.save();
}
