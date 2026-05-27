import type { Request, Response } from "express";
import { budgetService } from "../services/budget.service.js";
import { activityLogService } from "../services/mongo/activityLog.service.js";
import { insightService } from "../services/mongo/insight.service.js";
import { getRouteParam, getUserId } from "../utils/request.js";

const refreshInsights = async (userId: string) => {
  await insightService.refreshUserInsights(userId).catch(() => null);
};

export const budgetController = {
  async list(request: Request, response: Response) {
    const budgets = await budgetService.list(getUserId(request));
    return response.json(budgets);
  },

  async create(request: Request, response: Response) {
    const userId = getUserId(request);
    const budget = await budgetService.create(userId, request.body);

    await Promise.allSettled([
      activityLogService.log({
        userId,
        action: "budget.create",
        description: `Presupuesto guardado: ${budget?.category.name ?? "categoria"}`,
        ipAddress: request.ip,
        metadata: { budgetId: budget?.id },
      }),
      refreshInsights(userId),
    ]);

    return response.status(201).json(budget);
  },

  async update(request: Request, response: Response) {
    const userId = getUserId(request);
    const budgetId = getRouteParam(request, "id");
    const budget = await budgetService.update(
      userId,
      budgetId,
      request.body,
    );

    await Promise.allSettled([
      activityLogService.log({
        userId,
        action: "budget.update",
        description: `Presupuesto actualizado: ${budget?.category.name ?? "categoria"}`,
        ipAddress: request.ip,
        metadata: { budgetId },
      }),
      refreshInsights(userId),
    ]);

    return response.json(budget);
  },

  async remove(request: Request, response: Response) {
    const userId = getUserId(request);
    const budgetId = getRouteParam(request, "id");
    const result = await budgetService.remove(userId, budgetId);

    await Promise.allSettled([
      activityLogService.log({
        userId,
        action: "budget.delete",
        description: "Presupuesto eliminado",
        ipAddress: request.ip,
        metadata: { budgetId },
      }),
      refreshInsights(userId),
    ]);

    return response.json(result);
  },
};
