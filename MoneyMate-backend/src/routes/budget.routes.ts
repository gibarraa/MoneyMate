import { Router } from "express";
import { budgetController } from "../controllers/budget.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const budgetRouter = Router();

budgetRouter.get("/", asyncHandler(budgetController.list));
budgetRouter.post("/", asyncHandler(budgetController.create));
budgetRouter.put("/:id", asyncHandler(budgetController.update));
budgetRouter.delete("/:id", asyncHandler(budgetController.remove));
