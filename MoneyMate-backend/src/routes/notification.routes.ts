import { Router } from "express";
import { notificationController } from "../controllers/notification.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const notificationRouter = Router();

notificationRouter.get("/", asyncHandler(notificationController.list));
notificationRouter.post("/", asyncHandler(notificationController.create));
notificationRouter.post("/refresh", asyncHandler(notificationController.refresh));
notificationRouter.patch("/:id/read", asyncHandler(notificationController.markAsRead));
