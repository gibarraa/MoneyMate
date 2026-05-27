import type { Request, Response } from "express";
import { transactionService } from "../services/transaction.service.js";
import { activityLogService } from "../services/mongo/activityLog.service.js";
import { insightService } from "../services/mongo/insight.service.js";
import { getQueryString, getRouteParam, getUserId } from "../utils/request.js";

const refreshInsights = async (userId: string) => {
  await insightService.refreshUserInsights(userId).catch(() => null);
};

export const transactionController = {
  async list(request: Request, response: Response) {
    const userId = getUserId(request);
    const transactions = await transactionService.list(userId, {
      type: getQueryString(request.query.type),
      categoryId: getQueryString(request.query.categoryId),
      startDate: getQueryString(request.query.startDate),
      endDate: getQueryString(request.query.endDate),
    });

    return response.json(transactions);
  },

  async getById(request: Request, response: Response) {
    const transaction = await transactionService.getById(
      getUserId(request),
      getRouteParam(request, "id"),
    );

    return response.json(transaction);
  },

  async create(request: Request, response: Response) {
    const userId = getUserId(request);
    const transaction = await transactionService.create(userId, request.body);

    await Promise.allSettled([
      activityLogService.log({
        userId,
        action: "transaction.create",
        description: `Movimiento creado: ${transaction.description}`,
        ipAddress: request.ip,
        metadata: { transactionId: transaction.id, type: transaction.type },
      }),
      refreshInsights(userId),
    ]);

    return response.status(201).json(transaction);
  },

  async update(request: Request, response: Response) {
    const userId = getUserId(request);
    const transactionId = getRouteParam(request, "id");
    const transaction = await transactionService.update(
      userId,
      transactionId,
      request.body,
    );

    await Promise.allSettled([
      activityLogService.log({
        userId,
        action: "transaction.update",
        description: `Movimiento actualizado: ${transaction.description}`,
        ipAddress: request.ip,
        metadata: { transactionId: transaction.id },
      }),
      refreshInsights(userId),
    ]);

    return response.json(transaction);
  },

  async remove(request: Request, response: Response) {
    const userId = getUserId(request);
    const transactionId = getRouteParam(request, "id");
    const result = await transactionService.remove(userId, transactionId);

    await Promise.allSettled([
      activityLogService.log({
        userId,
        action: "transaction.delete",
        description: "Movimiento eliminado",
        ipAddress: request.ip,
        metadata: { transactionId },
      }),
      refreshInsights(userId),
    ]);

    return response.json(result);
  },
};
