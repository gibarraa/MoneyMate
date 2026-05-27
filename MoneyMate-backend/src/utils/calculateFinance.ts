import type {
  Budget,
  Category,
  Prisma,
  SavingsGoal,
  Transaction,
} from "@prisma/client";

type DecimalLike = Prisma.Decimal | number | string;

export const toNumber = (value: DecimalLike) => Number(value);

export const getMonthBounds = (date = new Date()) => {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);

  return { start, end, month: date.getMonth() + 1, year: date.getFullYear() };
};

export const calculateBudgetUsage = (
  budget: Budget,
  spentAmount: number,
) => {
  const limitAmount = toNumber(budget.limitAmount);
  const remainingAmount = Math.max(limitAmount - spentAmount, 0);
  const percentageUsed = limitAmount > 0 ? (spentAmount / limitAmount) * 100 : 0;

  return {
    limitAmount,
    spentAmount,
    percentageUsed: Number(percentageUsed.toFixed(2)),
    remainingAmount: Number(remainingAmount.toFixed(2)),
  };
};

export const calculateGoalProgress = (goal: SavingsGoal) => {
  const targetAmount = toNumber(goal.targetAmount);
  const currentAmount = toNumber(goal.currentAmount);
  const remainingAmount = Math.max(targetAmount - currentAmount, 0);
  const percentageCompleted = targetAmount > 0 ? (currentAmount / targetAmount) * 100 : 0;

  return {
    targetAmount,
    currentAmount,
    remainingAmount: Number(remainingAmount.toFixed(2)),
    percentageCompleted: Number(percentageCompleted.toFixed(2)),
  };
};

export const groupExpensesByCategory = (
  transactions: Array<Transaction & { category: Category }>,
) => {
  const totals = new Map<string, { total: number; categoryId: string }>();

  for (const transaction of transactions) {
    if (transaction.type !== "expense") {
      continue;
    }

    const current = totals.get(transaction.category.name) ?? {
      total: 0,
      categoryId: transaction.categoryId,
    };

    current.total += toNumber(transaction.amount);
    totals.set(transaction.category.name, current);
  }

  return Array.from(totals.entries())
    .map(([name, entry]) => ({
      categoryId: entry.categoryId,
      category: name,
      total: Number(entry.total.toFixed(2)),
    }))
    .sort((a, b) => b.total - a.total);
};

export const buildIncomeExpenseSeries = (
  transactions: Transaction[],
  months = 6,
) => {
  const now = new Date();
  return Array.from({ length: months }, (_, index) => {
    const pointDate = new Date(now.getFullYear(), now.getMonth() - (months - index - 1), 1);
    const month = pointDate.getMonth();
    const year = pointDate.getFullYear();
    const label = pointDate.toLocaleString("es-MX", { month: "short" });

    const monthTransactions = transactions.filter((transaction) => {
      const txDate = new Date(transaction.date);
      return txDate.getMonth() === month && txDate.getFullYear() === year;
    });

    const income = monthTransactions
      .filter((transaction) => transaction.type === "income")
      .reduce((total, transaction) => total + toNumber(transaction.amount), 0);
    const expense = monthTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + toNumber(transaction.amount), 0);

    return {
      label,
      income: Number(income.toFixed(2)),
      expense: Number(expense.toFixed(2)),
    };
  });
};
