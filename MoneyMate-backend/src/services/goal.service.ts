import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/appError.js";
import { calculateGoalProgress } from "../utils/calculateFinance.js";

export const goalService = {
  async list(userId: string) {
    const goals = await prisma.savingsGoal.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return goals.map((goal) => ({
      ...goal,
      ...calculateGoalProgress(goal),
    }));
  },

  async create(
    userId: string,
    input: {
      title?: string;
      description?: string;
      targetAmount?: number;
      currentAmount?: number;
      savedAmount?: number;
      deadline?: string;
    },
  ) {
    const currentAmount = input.currentAmount ?? input.savedAmount ?? 0;

    if (!input.title || !input.targetAmount || !input.deadline) {
      throw new AppError("Faltan campos obligatorios", 400);
    }

    const goal = await prisma.savingsGoal.create({
      data: {
        userId,
        title: input.title,
        description: input.description,
        targetAmount: input.targetAmount,
        currentAmount,
        deadline: new Date(input.deadline),
      },
    });

    return {
      ...goal,
      ...calculateGoalProgress(goal),
    };
  },

  async update(
    userId: string,
    goalId: string,
    input: {
      title?: string;
      description?: string;
      targetAmount?: number;
      currentAmount?: number;
      savedAmount?: number;
      deadline?: string;
    },
  ) {
    const goal = await prisma.savingsGoal.findFirst({
      where: { id: goalId, userId },
    });

    if (!goal) {
      throw new AppError("Meta no encontrada", 404);
    }

    const updated = await prisma.savingsGoal.update({
      where: { id: goalId },
      data: {
        title: input.title ?? goal.title,
        description: input.description ?? goal.description,
        targetAmount: input.targetAmount ?? goal.targetAmount,
        currentAmount: input.currentAmount ?? input.savedAmount ?? goal.currentAmount,
        deadline: input.deadline ? new Date(input.deadline) : goal.deadline,
      },
    });

    return {
      ...updated,
      ...calculateGoalProgress(updated),
    };
  },

  async patchProgress(userId: string, goalId: string, progress: { currentAmount?: number }) {
    const goal = await prisma.savingsGoal.findFirst({
      where: { id: goalId, userId },
    });

    if (!goal) {
      throw new AppError("Meta no encontrada", 404);
    }

    const updated = await prisma.savingsGoal.update({
      where: { id: goalId },
      data: {
        currentAmount: progress.currentAmount ?? goal.currentAmount,
      },
    });

    return {
      ...updated,
      ...calculateGoalProgress(updated),
    };
  },

  async remove(userId: string, goalId: string) {
    const goal = await prisma.savingsGoal.findFirst({
      where: { id: goalId, userId },
    });

    if (!goal) {
      throw new AppError("Meta no encontrada", 404);
    }

    await prisma.savingsGoal.delete({ where: { id: goalId } });
    return { success: true };
  },
};
