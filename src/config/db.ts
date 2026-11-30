import mongoose from "mongoose";
import { env } from "./env";
import { UserModel } from "../models/user.model";

export async function connectDB() {
  // Never print MONGODB_URI: it contains database credentials.
  console.log("Connecting to MongoDB...");
  await mongoose.connect(env.MONGODB_URI);
  const userIndexes = await UserModel.collection.indexes();
  if (userIndexes.some((index) => index.name === "name_1")) {
    await UserModel.collection.dropIndex("name_1");
  }
  console.log("MongoDB connected");
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
