import type { Request, Response } from "express";
import { dashboardService } from "../services/dashboard.service.js";
import { getUserId } from "../utils/request.js";

export const dashboardController = {
  async get(request: Request, response: Response) {
    const dashboard = await dashboardService.get(getUserId(request));
    return response.json(dashboard);
  },
};
