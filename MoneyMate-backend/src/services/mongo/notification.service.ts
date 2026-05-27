import { Notification } from "../../models/mongo/Notification.js";
import { budgetService } from "../budget.service.js";
import { goalService } from "../goal.service.js";
import { reportService } from "../report.service.js";

export const notificationService = {
  async list(userId: string) {
    return Notification.find({ userId }).sort({ createdAt: -1 }).lean();
  },

  async create(
    userId: string,
    input: { title?: string; message?: string; category?: string },
  ) {
    return Notification.create({
      userId,
      title: input.title,
      message: input.message,
      category: input.category ?? "general",
    });
  },

  async markAsRead(userId: string, notificationId: string) {
    return Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { read: true },
      { new: true },
    ).lean();
  },

  async refresh(userId: string) {
    const [budgets, goals, summary] = await Promise.all([
      budgetService.list(userId),
      goalService.list(userId),
      reportService.getMonthlySummary(userId),
    ]);

    await Notification.deleteMany({ userId, read: false });

    const notifications: Array<{ title: string; message: string; category: string }> = [];

    budgets
      .filter((budget) => budget.percentageUsed > 100)
      .forEach((budget) => {
        notifications.push({
          title: "Presupuesto superado",
          message: `${budget.category.name} ya rebasó su límite mensual.`,
          category: "budget",
        });
      });

    goals
      .filter((goal) => goal.percentageCompleted >= 80 && goal.percentageCompleted < 100)
      .forEach((goal) => {
        notifications.push({
          title: "Meta cerca",
          message: `${goal.title} ya va arriba de 80%.`,
          category: "goal",
        });
      });

    if (summary.totalExpense > summary.totalIncome) {
      notifications.push({
        title: "Gasto elevado",
        message: "Tus egresos están por encima de tus ingresos este mes.",
        category: "warning",
      });
    }

    if (notifications.length === 0) {
      return [];
    }

    return Notification.insertMany(
      notifications.map((notification) => ({
        userId,
        ...notification,
        read: false,
      })),
    );
  },
};
