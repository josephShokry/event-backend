import { UserModel } from "../../models/user.model";
import { AppError } from "../../utils/AppError";
import type { UserInput } from "./users.schema";

export async function createUser(ownerId: string, input: UserInput) {
  const existing = await UserModel.findOne({ createdBy: ownerId, name: input.name }).collation({ locale: "en", strength: 2 });
  if (existing) throw new AppError(409, "A user with this name already exists");
  return UserModel.create({ ...input, createdBy: ownerId });
}

export async function listUsers(ownerId: string) {
  return UserModel.find({ createdBy: ownerId }).sort({ name: 1 });
}

export async function getUser(ownerId: string, id: string) {
  const user = await UserModel.findOne({ _id: id, createdBy: ownerId });
  if (!user) throw new AppError(404, "User not found");
  return user;
}

export async function updateUser(ownerId: string, id: string, input: UserInput) {
  const user = await UserModel.findOne({ _id: id, createdBy: ownerId });
  if (!user) throw new AppError(404, "User not found");
  const duplicate = await UserModel.findOne({ _id: { $ne: id }, createdBy: ownerId, name: input.name })
    .collation({ locale: "en", strength: 2 });
  if (duplicate) throw new AppError(409, "A user with this name already exists");
  user.name = input.name;
  return user.save();
}

export async function deleteUser(ownerId: string, id: string) {
  const user = await UserModel.findOneAndDelete({ _id: id, createdBy: ownerId });
  if (!user) throw new AppError(404, "User not found");
}
