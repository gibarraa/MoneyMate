import { Router } from "express";
import { activityLogController } from "../controllers/activityLog.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const activityLogRouter = Router();

activityLogRouter.get("/", asyncHandler(activityLogController.list));
