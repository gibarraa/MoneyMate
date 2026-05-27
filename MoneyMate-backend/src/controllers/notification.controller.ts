import type { Request, Response } from "express";
import { notificationService } from "../services/mongo/notification.service.js";
import { getRouteParam, getUserId } from "../utils/request.js";

export const notificationController = {
  async list(request: Request, response: Response) {
    const notifications = await notificationService.list(getUserId(request));
    return response.json(notifications);
  },

  async create(request: Request, response: Response) {
    const notification = await notificationService.create(getUserId(request), request.body);
    return response.status(201).json(notification);
  },

  async markAsRead(request: Request, response: Response) {
    const notification = await notificationService.markAsRead(
      getUserId(request),
      getRouteParam(request, "id"),
    );

    return response.json(notification);
  },

  async refresh(request: Request, response: Response) {
    const notifications = await notificationService.refresh(getUserId(request));
    return response.json(notifications);
  },
};
