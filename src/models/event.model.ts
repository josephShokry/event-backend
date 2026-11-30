import { Schema, model, type InferSchemaType } from "mongoose";

const eventInstanceSchema = new Schema(
  {
    date: { type: Date, required: true },
    registeredUserIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
    attendanceUserIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { _id: true },
);

const eventSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 200 },
    details: { type: String, required: true, trim: true },
    instances: { type: [eventInstanceSchema], default: [] },
  },
  { timestamps: true },
);

export type Event = InferSchemaType<typeof eventSchema>;
export const EventModel = model("Event", eventSchema);
