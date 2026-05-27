import { Router } from "express";
import { spendingPatternController } from "../controllers/spendingPattern.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const spendingPatternRouter = Router();

spendingPatternRouter.get("/", asyncHandler(spendingPatternController.list));
spendingPatternRouter.post("/generate", asyncHandler(spendingPatternController.generate));
