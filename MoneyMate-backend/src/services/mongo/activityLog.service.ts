import { ActivityLog } from "../../models/mongo/ActivityLog.js";

export const activityLogService = {
  async log(input: {
    userId: string;
    action: string;
    description: string;
    ipAddress?: string;
    metadata?: unknown;
  }) {
    return ActivityLog.create(input);
  },

  async list(userId: string) {
    return ActivityLog.find({ userId }).sort({ createdAt: -1 }).limit(100).lean();
  },
};
