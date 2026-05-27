import { prisma } from "../config/prisma.js";
import {
  buildIncomeExpenseSeries,
  getMonthBounds,
  groupExpensesByCategory,
  toNumber,
} from "../utils/calculateFinance.js";

export const reportService = {
  async getMonthlySummary(userId: string, date = new Date()) {
    const { start, end, month, year } = getMonthBounds(date);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        date: { gte: start, lte: end },
      },
      include: { category: true, account: true },
      orderBy: { date: "desc" },
    });

    const totalIncome = transactions
      .filter((transaction) => transaction.type === "income")
      .reduce((total, transaction) => total + toNumber(transaction.amount), 0);
    const totalExpense = transactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + toNumber(transaction.amount), 0);
    const balance = totalIncome - totalExpense;
    const expensesByCategory = groupExpensesByCategory(transactions);
    const topExpense = expensesByCategory[0];

    return {
      month,
      year,
      monthLabel: new Intl.DateTimeFormat("es-MX", {
        month: "long",
        year: "numeric",
      }).format(date),
      totalIncome: Number(totalIncome.toFixed(2)),
      totalExpense: Number(totalExpense.toFixed(2)),
      balance: Number(balance.toFixed(2)),
      transactionCount: transactions.length,
      topExpenseCategory: topExpense?.category ?? "Sin datos",
      expensesByCategory,
      incomeVsExpense: buildIncomeExpenseSeries(transactions),
      recentTransactions: transactions.slice(0, 5).map((transaction) => ({
        ...transaction,
        amount: toNumber(transaction.amount),
        account: { ...transaction.account, balance: toNumber(transaction.account.balance) },
      })),
    };
  },

  async generate(userId: string, date = new Date()) {
    const summary = await this.getMonthlySummary(userId, date);

    const report = await prisma.report.upsert({
      where: {
        userId_month_year: {
          userId,
          month: summary.month,
          year: summary.year,
        },
      },
      update: {
        totalIncome: summary.totalIncome,
        totalExpense: summary.totalExpense,
        balance: summary.balance,
        topExpenseCategory: summary.topExpenseCategory,
        transactionCount: summary.transactionCount,
        generatedAt: new Date(),
      },
      create: {
        userId,
        month: summary.month,
        year: summary.year,
        totalIncome: summary.totalIncome,
        totalExpense: summary.totalExpense,
        balance: summary.balance,
        topExpenseCategory: summary.topExpenseCategory,
        transactionCount: summary.transactionCount,
      },
    });

    return {
      ...report,
      totalIncome: toNumber(report.totalIncome),
      totalExpense: toNumber(report.totalExpense),
      balance: toNumber(report.balance),
      summary,
    };
  },
};
