import { Schema, model, type InferSchemaType } from "mongoose";

const activityLogSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    action: { type: String, required: true },
    description: { type: String, required: true },
    ipAddress: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  {
    timestamps: true,
    collection: "activity_logs",
  },
);

export type ActivityLogDocument = InferSchemaType<typeof activityLogSchema>;

export const ActivityLog = model("ActivityLog", activityLogSchema);
