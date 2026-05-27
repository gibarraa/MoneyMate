import { Schema, model, type InferSchemaType } from "mongoose";

const spendingPatternSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    category: { type: String, required: true },
    totalSpent: { type: Number, required: true },
    transactionCount: { type: Number, required: true },
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    pattern: { type: String, required: true },
    riskLevel: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "low",
    },
  },
  {
    timestamps: true,
    collection: "spending_patterns",
  },
);

spendingPatternSchema.index({ userId: 1, category: 1, month: 1, year: 1 }, { unique: true });

export type SpendingPatternDocument = InferSchemaType<typeof spendingPatternSchema>;

export const SpendingPattern = model("SpendingPattern", spendingPatternSchema);
