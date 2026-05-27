import { Prisma, TransactionType } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/appError.js";
import { getMonthBounds, toNumber } from "../utils/calculateFinance.js";

const transactionInclude = {
  category: true,
  account: true,
} as const;

const transactionToResponse = (
  transaction: Prisma.TransactionGetPayload<{ include: typeof transactionInclude }>,
) => ({
  ...transaction,
  amount: toNumber(transaction.amount),
  account: { ...transaction.account, balance: toNumber(transaction.account.balance) },
});

const balanceDelta = (amount: number, type: TransactionType) =>
  type === TransactionType.income ? amount : -amount;

const ensureTransactionOwnership = async (userId: string, transactionId: string) => {
  const transaction = await prisma.transaction.findFirst({
    where: { id: transactionId, userId },
    include: transactionInclude,
  });

  if (!transaction) {
    throw new AppError("Movimiento no encontrado", 404);
  }

  return transaction;
};

export const transactionService = {
  async list(
    userId: string,
    filters: {
      type?: string;
      categoryId?: string;
      startDate?: string;
      endDate?: string;
    },
  ) {
    const where: Prisma.TransactionWhereInput = { userId };

    if (filters.type && ["income", "expense"].includes(filters.type)) {
      where.type = filters.type as TransactionType;
    }

    if (filters.categoryId) {
      where.categoryId = filters.categoryId;
    }

    if (filters.startDate || filters.endDate) {
      where.date = {};

      if (filters.startDate) {
        where.date.gte = new Date(filters.startDate);
      }

      if (filters.endDate) {
        where.date.lte = new Date(filters.endDate);
      }
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: transactionInclude,
      orderBy: { date: "desc" },
    });

    return transactions.map(transactionToResponse);
  },

  async create(
    userId: string,
    input: {
      accountId?: string;
      categoryId?: string;
      amount?: number;
      type?: TransactionType;
      description?: string;
      notes?: string;
      date?: string;
    },
  ) {
    if (!input.accountId || !input.categoryId || !input.amount || !input.type || !input.description) {
      throw new AppError("Faltan campos obligatorios", 400);
    }

    const amount = input.amount;
    const type = input.type;
    const description = input.description;
    const accountId = input.accountId;
    const categoryId = input.categoryId;

    if (amount <= 0) {
      throw new AppError("El monto debe ser mayor a 0", 400);
    }

    const [account, category] = await Promise.all([
      prisma.account.findFirst({ where: { id: accountId, userId } }),
      prisma.category.findUnique({ where: { id: categoryId } }),
    ]);

    if (!account) {
      throw new AppError("Cuenta no encontrada", 404);
    }

    if (!category) {
      throw new AppError("Categoría no encontrada", 404);
    }

    const transaction = await prisma.$transaction(async (tx) => {
      const created = await tx.transaction.create({
        data: {
          userId,
          accountId: account.id,
          categoryId: category.id,
          amount,
          type,
          description,
          notes: input.notes,
          date: input.date ? new Date(input.date) : new Date(),
        },
        include: transactionInclude,
      });

      await tx.account.update({
        where: { id: account.id },
        data: {
          balance: {
            increment: balanceDelta(amount, type),
          },
        },
      });

      return created;
    });

    const fresh = await prisma.transaction.findUniqueOrThrow({
      where: { id: transaction.id },
      include: transactionInclude,
    });

    return transactionToResponse(fresh);
  },

  async getById(userId: string, transactionId: string) {
    const transaction = await ensureTransactionOwnership(userId, transactionId);
    return transactionToResponse(transaction);
  },

  async update(
    userId: string,
    transactionId: string,
    input: {
      accountId?: string;
      categoryId?: string;
      amount?: number;
      type?: TransactionType;
      description?: string;
      notes?: string;
      date?: string;
    },
  ) {
    const current = await ensureTransactionOwnership(userId, transactionId);
    const nextAmount = input.amount ?? toNumber(current.amount);
    const nextType = input.type ?? current.type;
    const nextAccountId = input.accountId ?? current.accountId;

    if (nextAmount <= 0) {
      throw new AppError("El monto debe ser mayor a 0", 400);
    }

    const [nextAccount, nextCategory] = await Promise.all([
      prisma.account.findFirst({ where: { id: nextAccountId, userId } }),
      prisma.category.findUnique({
        where: { id: input.categoryId ?? current.categoryId },
      }),
    ]);

    if (!nextAccount) {
      throw new AppError("Cuenta no encontrada", 404);
    }

    if (!nextCategory) {
      throw new AppError("Categoría no encontrada", 404);
    }

    await prisma.$transaction(async (tx) => {
      await tx.account.update({
        where: { id: current.accountId },
        data: {
          balance: {
            decrement: balanceDelta(toNumber(current.amount), current.type),
          },
        },
      });

      await tx.account.update({
        where: { id: nextAccount.id },
        data: {
          balance: {
            increment: balanceDelta(nextAmount, nextType),
          },
        },
      });

      await tx.transaction.update({
        where: { id: transactionId },
        data: {
          accountId: nextAccount.id,
          categoryId: nextCategory.id,
          amount: nextAmount,
          type: nextType,
          description: input.description ?? current.description,
          notes: input.notes ?? current.notes,
          date: input.date ? new Date(input.date) : current.date,
        },
      });
    });

    const updated = await prisma.transaction.findUniqueOrThrow({
      where: { id: transactionId },
      include: transactionInclude,
    });

    return transactionToResponse(updated);
  },

  async remove(userId: string, transactionId: string) {
    const transaction = await ensureTransactionOwnership(userId, transactionId);

    await prisma.$transaction(async (tx) => {
      await tx.transaction.delete({ where: { id: transactionId } });
      await tx.account.update({
        where: { id: transaction.accountId },
        data: {
          balance: {
            decrement: balanceDelta(toNumber(transaction.amount), transaction.type),
          },
        },
      });
    });

    return { success: true };
  },

  async getMonthlyTotals(userId: string, date = new Date()) {
    const { start, end } = getMonthBounds(date);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: start,
          lte: end,
        },
      },
      include: { category: true },
    });

    const income = transactions
      .filter((transaction) => transaction.type === "income")
      .reduce((total, transaction) => total + toNumber(transaction.amount), 0);
    const expense = transactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + toNumber(transaction.amount), 0);

    return { transactions, income, expense, start, end };
  },
};
