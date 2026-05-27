import { prisma } from "../../config/prisma.js";
import { AIRecommendation } from "../../models/mongo/AIRecommendation.js";
import { budgetService } from "../budget.service.js";
import { goalService } from "../goal.service.js";
import { reportService } from "../report.service.js";

type RecommendationSeed = {
  title: string;
  message: string;
  type: "saving" | "warning" | "habit" | "budget" | "goal";
  priority: "low" | "medium" | "high";
};

export const recommendationService = {
  async list(userId: string) {
    return AIRecommendation.find({ userId }).sort({ createdAt: -1 }).lean();
  },

  async create(
    userId: string,
    input: {
      title?: string;
      message?: string;
      type?: RecommendationSeed["type"];
      priority?: RecommendationSeed["priority"];
      source?: string;
    },
  ) {
    return AIRecommendation.create({
      userId,
      title: input.title,
      message: input.message,
      type: input.type ?? "habit",
      priority: input.priority ?? "medium",
      source: input.source ?? "manual",
    });
  },

  async markAsRead(userId: string, recommendationId: string) {
    return AIRecommendation.findOneAndUpdate(
      { _id: recommendationId, userId },
      { read: true },
      { new: true },
    ).lean();
  },

  async refresh(userId: string) {
    const [summary, budgets, goals] = await Promise.all([
      reportService.getMonthlySummary(userId),
      budgetService.list(userId),
      goalService.list(userId),
    ]);

    const rules: RecommendationSeed[] = [];

    if (summary.totalExpense > summary.totalIncome) {
      rules.push({
        title: "Gastaste más",
        message: "Este mes tus egresos superan tus ingresos.",
        type: "warning",
        priority: "high",
      });
    }

    const foodCategory = summary.expensesByCategory.find((item) => item.category === "Comida");
    if (foodCategory && summary.totalExpense > 0 && foodCategory.total / summary.totalExpense > 0.3) {
      rules.push({
        title: "Comida elevada",
        message: "Comida ya pesa bastante dentro de tus egresos.",
        type: "habit",
        priority: "medium",
      });
    }

    if (goals.length === 0) {
      rules.push({
        title: "Crea una meta",
        message: "Activa una meta de ahorro para medir avance real.",
        type: "goal",
        priority: "medium",
      });
    }

    if (budgets.some((budget) => budget.percentageUsed > 90)) {
      rules.push({
        title: "Presupuesto al límite",
        message: "Uno de tus presupuestos ya está por arriba de 90%.",
        type: "budget",
        priority: "high",
      });
    }

    if (summary.balance > 0) {
      rules.push({
        title: "Buen mes",
        message: "Tienes ahorro positivo, podrías subir tu meta actual.",
        type: "saving",
        priority: "low",
      });
    }

    await AIRecommendation.deleteMany({ userId, source: "auto" });

    if (rules.length === 0) {
      return [];
    }

    return AIRecommendation.insertMany(
      rules.map((rule) => ({
        userId,
        ...rule,
        source: "auto",
        read: false,
      })),
    );
  },
};
