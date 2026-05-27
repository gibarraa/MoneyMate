import type { Request, Response } from "express";
import { activityLogService } from "../services/mongo/activityLog.service.js";
import { getUserId } from "../utils/request.js";

export const activityLogController = {
  async list(request: Request, response: Response) {
    const logs = await activityLogService.list(getUserId(request));
    return response.json(logs);
  },
};
