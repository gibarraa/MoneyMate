import type { Request, Response } from "express";
import { recommendationService } from "../services/mongo/recommendation.service.js";
import { activityLogService } from "../services/mongo/activityLog.service.js";
import { getRouteParam, getUserId } from "../utils/request.js";

export const recommendationController = {
  async list(request: Request, response: Response) {
    const recommendations = await recommendationService.list(getUserId(request));
    return response.json(recommendations);
  },

  async create(request: Request, response: Response) {
    const userId = getUserId(request);
    const recommendation = await recommendationService.create(userId, request.body);

    await activityLogService
      .log({
        userId,
        action: "recommendation.create",
        description: `Recomendacion creada: ${recommendation.title}`,
        ipAddress: request.ip,
        metadata: { recommendationId: String(recommendation._id) },
      })
      .catch(() => null);

    return response.status(201).json(recommendation);
  },

  async markAsRead(request: Request, response: Response) {
    const recommendation = await recommendationService.markAsRead(
      getUserId(request),
      getRouteParam(request, "id"),
    );

    return response.json(recommendation);
  },

  async refresh(request: Request, response: Response) {
    const recommendations = await recommendationService.refresh(getUserId(request));
    return response.json(recommendations);
  },
};
