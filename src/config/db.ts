import mongoose from "mongoose";
import { env } from "./env";

export async function connectDB() {
  console.log("Connecting to MongoDB... on ", env.MONGODB_URI);
  await mongoose.connect(env.MONGODB_URI);
  console.log("MongoDB connected");
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
