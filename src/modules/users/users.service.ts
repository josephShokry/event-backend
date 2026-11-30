import { UserModel, userNameCollation } from "../../models/user.model";
import { AppError } from "../../utils/AppError";
import type { UserInput } from "./users.schema";

export async function createUser(input: UserInput) {
  const existing = await UserModel.findOne({ name: input.name }).collation(userNameCollation);
  if (existing) throw new AppError(409, "A user with this name already exists");
  return UserModel.create(input);
}

export async function listUsers() {
  return UserModel.find().sort({ name: 1 });
}

export async function getUser(id: string) {
  const user = await UserModel.findById(id);
  if (!user) throw new AppError(404, "User not found");
  return user;
}

export async function updateUser(id: string, input: UserInput) {
  const user = await UserModel.findById(id);
  if (!user) throw new AppError(404, "User not found");
  const duplicate = await UserModel.findOne({ _id: { $ne: id }, name: input.name })
    .collation(userNameCollation);
  if (duplicate) throw new AppError(409, "A user with this name already exists");
  user.name = input.name;
  return user.save();
}

export async function deleteUser(id: string) {
  const user = await UserModel.findByIdAndDelete(id);
  if (!user) throw new AppError(404, "User not found");
}
