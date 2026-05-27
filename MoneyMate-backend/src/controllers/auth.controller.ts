import type { Request, Response } from "express";
import { authService } from "../services/auth.service.js";
import { activityLogService } from "../services/mongo/activityLog.service.js";
import { getUserId } from "../utils/request.js";

export const authController = {
  async register(request: Request, response: Response) {
    const session = await authService.register(request.body);

    await activityLogService
      .log({
        userId: session.user.id,
        action: "auth.register",
        description: "Usuario registrado",
        ipAddress: request.ip,
        metadata: { email: session.user.email },
      })
      .catch(() => null);

    return response.status(201).json(session);
  },

  async login(request: Request, response: Response) {
    const session = await authService.login(request.body);

    await activityLogService
      .log({
        userId: session.user.id,
        action: "auth.login",
        description: "Inicio de sesion",
        ipAddress: request.ip,
        metadata: { email: session.user.email },
      })
      .catch(() => null);

    return response.json(session);
  },

  async me(request: Request, response: Response) {
    const profile = await authService.getProfile(getUserId(request));
    return response.json(profile);
  },
};
