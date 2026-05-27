import { Schema, model, type InferSchemaType } from "mongoose";

const notificationSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    category: { type: String, required: true },
    read: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    collection: "notifications",
  },
);

export type NotificationDocument = InferSchemaType<typeof notificationSchema>;

export const Notification = model("Notification", notificationSchema);
