import { Schema, model, type InferSchemaType } from "mongoose";

const aiRecommendationSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["saving", "warning", "habit", "budget", "goal"],
      required: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    source: { type: String, default: "auto" },
    read: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    collection: "ai_recommendations",
  },
);

export type AIRecommendationDocument = InferSchemaType<typeof aiRecommendationSchema>;

export const AIRecommendation = model("AIRecommendation", aiRecommendationSchema);
