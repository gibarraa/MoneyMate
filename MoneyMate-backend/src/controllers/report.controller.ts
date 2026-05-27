import type { Request, Response } from "express";
import { reportService } from "../services/report.service.js";
import { activityLogService } from "../services/mongo/activityLog.service.js";
import { recommendationService } from "../services/mongo/recommendation.service.js";
import { getUserId } from "../utils/request.js";

export const reportController = {
  async monthly(request: Request, response: Response) {
    const date = request.query.date ? new Date(String(request.query.date)) : new Date();
    const userId = getUserId(request);
    const [summary, recommendations] = await Promise.all([
      reportService.getMonthlySummary(userId, date),
      recommendationService.list(userId),
    ]);

    return response.json({
      ...summary,
      recommendation: recommendations[0] ?? null,
    });
  },

  async generate(request: Request, response: Response) {
    const date = request.body?.date ? new Date(String(request.body.date)) : new Date();
    const userId = getUserId(request);
    const report = await reportService.generate(userId, date);

    await activityLogService
      .log({
        userId,
        action: "report.generate",
        description: "Reporte mensual generado",
        ipAddress: request.ip,
        metadata: { reportId: report.id, month: report.month, year: report.year },
      })
      .catch(() => null);

    return response.status(201).json(report);
  },
};
