import { prisma } from "../../config/prisma.js";
import { SpendingPattern } from "../../models/mongo/SpendingPattern.js";
import { getMonthBounds, groupExpensesByCategory } from "../../utils/calculateFinance.js";

export const spendingPatternService = {
  async list(userId: string) {
    return SpendingPattern.find({ userId }).sort({ year: -1, month: -1, totalSpent: -1 }).lean();
  },

  async generate(userId: string, date = new Date()) {
    const { start, end, month, year } = getMonthBounds(date);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        type: "expense",
        date: { gte: start, lte: end },
      },
      include: { category: true },
    });

    const grouped = groupExpensesByCategory(transactions);
    const totalExpense = grouped.reduce((sum, item) => sum + item.total, 0);

    const documents = await Promise.all(
      grouped.map((item) => {
        const share = totalExpense > 0 ? (item.total / totalExpense) * 100 : 0;
        const riskLevel = share > 30 ? "high" : share > 20 ? "medium" : "low";
        const pattern = `${item.category} representa ${share.toFixed(0)}% de tus egresos.`;

        return SpendingPattern.findOneAndUpdate(
          { userId, category: item.category, month, year },
          {
            userId,
            category: item.category,
            totalSpent: item.total,
            transactionCount: transactions.filter((entry) => entry.categoryId === item.categoryId).length,
            month,
            year,
            pattern,
            riskLevel,
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        ).lean();
      }),
    );

    return documents;
  },
};
