import { prisma } from "../config/prisma.js";
import { reportService } from "./report.service.js";
import { toNumber } from "../utils/calculateFinance.js";
import { AIRecommendation } from "../models/mongo/AIRecommendation.js";

export const dashboardService = {
  async get(userId: string) {
    const [summary, accounts, recommendations] = await Promise.all([
      reportService.getMonthlySummary(userId),
      prisma.account.findMany({ where: { userId } }),
      AIRecommendation.find({ userId }).sort({ createdAt: -1 }).limit(3).lean(),
    ]);

    const balance = accounts.reduce((total, account) => total + toNumber(account.balance), 0);

    return {
      balance: Number(balance.toFixed(2)),
      monthlyIncome: summary.totalIncome,
      monthlyExpense: summary.totalExpense,
      estimatedSavings: summary.balance,
      recentTransactions: summary.recentTransactions,
      expensesByCategory: summary.expensesByCategory,
      incomeVsExpense: summary.incomeVsExpense,
      recommendations,
    };
  },
};
