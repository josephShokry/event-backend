import { Schema, model, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
  { name: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 } },
  { timestamps: true },
);

// Use a MongoDB-supported locale; strength 2 ignores case while comparing Unicode names.
export const userNameCollation = { locale: "en", strength: 2 } as const;
userSchema.index({ name: 1 }, { unique: true, collation: userNameCollation });

export type User = InferSchemaType<typeof userSchema>;
export const UserModel = model("User", userSchema);
