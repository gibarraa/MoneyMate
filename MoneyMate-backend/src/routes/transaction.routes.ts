import { Router } from "express";
import { transactionController } from "../controllers/transaction.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const transactionRouter = Router();

transactionRouter.get("/", asyncHandler(transactionController.list));
transactionRouter.post("/", asyncHandler(transactionController.create));
transactionRouter.get("/:id", asyncHandler(transactionController.getById));
transactionRouter.put("/:id", asyncHandler(transactionController.update));
transactionRouter.delete("/:id", asyncHandler(transactionController.remove));
