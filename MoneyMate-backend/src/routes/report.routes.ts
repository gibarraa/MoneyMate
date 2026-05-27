import { Router } from "express";
import { reportController } from "../controllers/report.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const reportRouter = Router();

reportRouter.get("/monthly", asyncHandler(reportController.monthly));
reportRouter.post("/generate", asyncHandler(reportController.generate));
