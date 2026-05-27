import type { Request, Response } from "express";
import { accountService } from "../services/account.service.js";
import { activityLogService } from "../services/mongo/activityLog.service.js";
import { getRouteParam, getUserId } from "../utils/request.js";

export const accountController = {
  async list(request: Request, response: Response) {
    const accounts = await accountService.list(getUserId(request));
    return response.json(accounts);
  },

  async create(request: Request, response: Response) {
    const userId = getUserId(request);
    const account = await accountService.create(userId, request.body);

    await activityLogService
      .log({
        userId,
        action: "account.create",
        description: `Cuenta creada: ${account.name}`,
        ipAddress: request.ip,
        metadata: { accountId: account.id, type: account.type },
      })
      .catch(() => null);

    return response.status(201).json(account);
  },

  async update(request: Request, response: Response) {
    const userId = getUserId(request);
    const account = await accountService.update(
      userId,
      getRouteParam(request, "id"),
      request.body,
    );

    await activityLogService
      .log({
        userId,
        action: "account.update",
        description: `Cuenta actualizada: ${account.name}`,
        ipAddress: request.ip,
        metadata: { accountId: account.id },
      })
      .catch(() => null);

    return response.json(account);
  },

  async remove(request: Request, response: Response) {
    const userId = getUserId(request);
    const accountId = getRouteParam(request, "id");
    const result = await accountService.remove(userId, accountId);

    await activityLogService
      .log({
        userId,
        action: "account.delete",
        description: "Cuenta eliminada",
        ipAddress: request.ip,
        metadata: { accountId },
      })
      .catch(() => null);

    return response.json(result);
  },
};
