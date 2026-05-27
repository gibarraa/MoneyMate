import type { Request, Response } from "express";
import { goalService } from "../services/goal.service.js";
import { activityLogService } from "../services/mongo/activityLog.service.js";
import { insightService } from "../services/mongo/insight.service.js";
import { getRouteParam, getUserId } from "../utils/request.js";

const refreshInsights = async (userId: string) => {
  await insightService.refreshUserInsights(userId).catch(() => null);
};

export const goalController = {
  async list(request: Request, response: Response) {
    const goals = await goalService.list(getUserId(request));
    return response.json(goals);
  },

  async create(request: Request, response: Response) {
    const userId = getUserId(request);
    const goal = await goalService.create(userId, request.body);

    await Promise.allSettled([
      activityLogService.log({
        userId,
        action: "goal.create",
        description: `Meta creada: ${goal.title}`,
        ipAddress: request.ip,
        metadata: { goalId: goal.id },
      }),
      refreshInsights(userId),
    ]);

    return response.status(201).json(goal);
  },

  async update(request: Request, response: Response) {
    const userId = getUserId(request);
    const goal = await goalService.update(userId, getRouteParam(request, "id"), request.body);

    await Promise.allSettled([
      activityLogService.log({
        userId,
        action: "goal.update",
        description: `Meta actualizada: ${goal.title}`,
        ipAddress: request.ip,
        metadata: { goalId: goal.id },
      }),
      refreshInsights(userId),
    ]);

    return response.json(goal);
  },

  async patchProgress(request: Request, response: Response) {
    const userId = getUserId(request);
    const goal = await goalService.patchProgress(
      userId,
      getRouteParam(request, "id"),
      request.body,
    );

    await Promise.allSettled([
      activityLogService.log({
        userId,
        action: "goal.progress",
        description: `Progreso actualizado: ${goal.title}`,
        ipAddress: request.ip,
        metadata: { goalId: goal.id },
      }),
      refreshInsights(userId),
    ]);

    return response.json(goal);
  },

  async remove(request: Request, response: Response) {
    const userId = getUserId(request);
    const goalId = getRouteParam(request, "id");
    const result = await goalService.remove(userId, goalId);

    await Promise.allSettled([
      activityLogService.log({
        userId,
        action: "goal.delete",
        description: "Meta eliminada",
        ipAddress: request.ip,
        metadata: { goalId },
      }),
      refreshInsights(userId),
    ]);

    return response.json(result);
  },
};
