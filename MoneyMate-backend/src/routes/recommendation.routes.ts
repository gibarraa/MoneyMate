import { Router } from "express";
import { recommendationController } from "../controllers/recommendation.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const recommendationRouter = Router();

recommendationRouter.get("/", asyncHandler(recommendationController.list));
recommendationRouter.post("/", asyncHandler(recommendationController.create));
recommendationRouter.post("/refresh", asyncHandler(recommendationController.refresh));
recommendationRouter.patch("/:id/read", asyncHandler(recommendationController.markAsRead));
