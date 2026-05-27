import { Router } from "express";
import { goalController } from "../controllers/goal.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const goalRouter = Router();

goalRouter.get("/", asyncHandler(goalController.list));
goalRouter.post("/", asyncHandler(goalController.create));
goalRouter.put("/:id", asyncHandler(goalController.update));
goalRouter.patch("/:id/progress", asyncHandler(goalController.patchProgress));
goalRouter.delete("/:id", asyncHandler(goalController.remove));
