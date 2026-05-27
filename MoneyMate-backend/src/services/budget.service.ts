import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/appError.js";
import {
  calculateBudgetUsage,
  getMonthBounds,
  toNumber,
} from "../utils/calculateFinance.js";

const budgetInclude = {
  category: true,
} as const;

export const budgetService = {
  async list(userId: string) {
    const budgets = await prisma.budget.findMany({
      where: { userId },
      include: budgetInclude,
      orderBy: [{ year: "desc" }, { month: "desc" }],
    });

    return Promise.all(
      budgets.map(async (budget) => {
        const start = new Date(budget.year, budget.month - 1, 1);
        const end = new Date(budget.year, budget.month, 0, 23, 59, 59, 999);
        const spentAmount = await prisma.transaction.aggregate({
          _sum: { amount: true },
          where: {
            userId,
            categoryId: budget.categoryId,
            type: "expense",
            date: { gte: start, lte: end },
          },
        });

        return {
          ...budget,
          ...calculateBudgetUsage(budget, toNumber(spentAmount._sum.amount ?? 0)),
        };
      }),
    );
  },

  async create(
    userId: string,
    input: {
      categoryId?: string;
      limitAmount?: number;
      limit?: number;
      month?: number;
      year?: number;
    },
  ) {
    const { month, year } = getMonthBounds();
    const limitAmount = input.limitAmount ?? input.limit;

    if (!input.categoryId || !limitAmount) {
      throw new AppError("Faltan campos obligatorios", 400);
    }

    const category = await prisma.category.findUnique({
      where: { id: input.categoryId },
    });

    if (!category) {
      throw new AppError("Categoría no encontrada", 404);
    }

    const budget = await prisma.budget.upsert({
      where: {
        userId_categoryId_month_year: {
          userId,
          categoryId: input.categoryId,
          month: input.month ?? month,
          year: input.year ?? year,
        },
      },
      update: { limitAmount },
      create: {
        userId,
        categoryId: input.categoryId,
        limitAmount,
        month: input.month ?? month,
        year: input.year ?? year,
      },
      include: budgetInclude,
    });

    const [result] = await Promise.all([this.list(userId)]);
    return result.find((item) => item.id === budget.id);
  },

  async update(
    userId: string,
    budgetId: string,
    input: { limitAmount?: number; limit?: number },
  ) {
    const budget = await prisma.budget.findFirst({
      where: { id: budgetId, userId },
    });

    if (!budget) {
      throw new AppError("Presupuesto no encontrado", 404);
    }

    await prisma.budget.update({
      where: { id: budgetId },
      data: {
        limitAmount: input.limitAmount ?? input.limit ?? budget.limitAmount,
      },
    });

    const budgets = await this.list(userId);
    return budgets.find((item) => item.id === budgetId);
  },

  async remove(userId: string, budgetId: string) {
    const budget = await prisma.budget.findFirst({
      where: { id: budgetId, userId },
    });

    if (!budget) {
      throw new AppError("Presupuesto no encontrado", 404);
    }

    await prisma.budget.delete({ where: { id: budgetId } });
    return { success: true };
  },
};
