import type { Request, Response } from "express";
import { spendingPatternService } from "../services/mongo/spendingPattern.service.js";
import { getUserId } from "../utils/request.js";

export const spendingPatternController = {
  async list(request: Request, response: Response) {
    const patterns = await spendingPatternService.list(getUserId(request));
    return response.json(patterns);
  },

  async generate(request: Request, response: Response) {
    const date = request.body?.date ? new Date(String(request.body.date)) : new Date();
    const patterns = await spendingPatternService.generate(getUserId(request), date);
    return response.json(patterns);
  },
};
