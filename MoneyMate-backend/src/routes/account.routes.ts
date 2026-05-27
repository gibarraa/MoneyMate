import { Router } from "express";
import { accountController } from "../controllers/account.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const accountRouter = Router();

accountRouter.get("/", asyncHandler(accountController.list));
accountRouter.post("/", asyncHandler(accountController.create));
accountRouter.put("/:id", asyncHandler(accountController.update));
accountRouter.delete("/:id", asyncHandler(accountController.remove));
