import cors from "cors";
import express from "express";
import morgan from "morgan";
import { env } from "./config/env.js";
import { authMiddleware } from "./middleware/auth.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { accountRouter } from "./routes/account.routes.js";
import { activityLogRouter } from "./routes/activityLog.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { budgetRouter } from "./routes/budget.routes.js";
import { dashboardRouter } from "./routes/dashboard.routes.js";
import { goalRouter } from "./routes/goal.routes.js";
import { notificationRouter } from "./routes/notification.routes.js";
import { recommendationRouter } from "./routes/recommendation.routes.js";
import { reportRouter } from "./routes/report.routes.js";
import { spendingPatternRouter } from "./routes/spendingPattern.routes.js";
import { transactionRouter } from "./routes/transaction.routes.js";

export const app = express();

app.use(
  cors({
    origin: env.clientUrl.split(",").map((value) => value.trim()),
    credentials: true,
  }),
);
app.use(express.json());
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", service: "moneymate-backend" });
});

app.use("/api/auth", authRouter);
app.use("/api/accounts", authMiddleware, accountRouter);
app.use("/api/transactions", authMiddleware, transactionRouter);
app.use("/api/budgets", authMiddleware, budgetRouter);
app.use("/api/goals", authMiddleware, goalRouter);
app.use("/api/reports", authMiddleware, reportRouter);
app.use("/api/dashboard", authMiddleware, dashboardRouter);
app.use("/api/recommendations", authMiddleware, recommendationRouter);
app.use("/api/notifications", authMiddleware, notificationRouter);
app.use("/api/activity-logs", authMiddleware, activityLogRouter);
app.use("/api/spending-patterns", authMiddleware, spendingPatternRouter);

app.use((_request, response) => {
  response.status(404).json({ message: "Ruta no encontrada" });
});

app.use(errorMiddleware);
