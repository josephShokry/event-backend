import { Schema, model, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    email: { type: String, trim: true, lowercase: true },
    passwordHash: { type: String, select: false },
    googleSubject: { type: String, select: false },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

userSchema.index({ email: 1 }, { unique: true, sparse: true });
userSchema.index({ googleSubject: 1 }, { unique: true, sparse: true });

export type User = InferSchemaType<typeof userSchema>;
export const UserModel = model("User", userSchema);
