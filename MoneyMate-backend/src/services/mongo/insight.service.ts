import { notificationService } from "./notification.service.js";
import { recommendationService } from "./recommendation.service.js";
import { spendingPatternService } from "./spendingPattern.service.js";

export const insightService = {
  async refreshUserInsights(userId: string) {
    const [patterns, recommendations, notifications] = await Promise.all([
      spendingPatternService.generate(userId),
      recommendationService.refresh(userId),
      notificationService.refresh(userId),
    ]);

    return { patterns, recommendations, notifications };
  },
};
