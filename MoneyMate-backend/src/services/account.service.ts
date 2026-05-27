import { AccountType } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/appError.js";
import { toNumber } from "../utils/calculateFinance.js";

const accountSelect = {
  id: true,
  userId: true,
  name: true,
  type: true,
  balance: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const accountService = {
  async list(userId: string) {
    const accounts = await prisma.account.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      select: accountSelect,
    });

    return accounts.map((account) => ({
      ...account,
      balance: toNumber(account.balance),
    }));
  },

  async create(
    userId: string,
    input: { name?: string; type?: AccountType; balance?: number },
  ) {
    if (!input.name || !input.type) {
      throw new AppError("Faltan campos obligatorios", 400);
    }

    const account = await prisma.account.create({
      data: {
        userId,
        name: input.name,
        type: input.type,
        balance: input.balance ?? 0,
      },
      select: accountSelect,
    });

    return { ...account, balance: toNumber(account.balance) };
  },

  async update(
    userId: string,
    accountId: string,
    input: { name?: string; type?: AccountType },
  ) {
    const account = await prisma.account.findFirst({
      where: { id: accountId, userId },
    });

    if (!account) {
      throw new AppError("Cuenta no encontrada", 404);
    }

    const updated = await prisma.account.update({
      where: { id: accountId },
      data: {
        name: input.name ?? account.name,
        type: input.type ?? account.type,
      },
      select: accountSelect,
    });

    return { ...updated, balance: toNumber(updated.balance) };
  },

  async remove(userId: string, accountId: string) {
    const account = await prisma.account.findFirst({
      where: { id: accountId, userId },
      include: { transactions: { select: { id: true }, take: 1 } },
    });

    if (!account) {
      throw new AppError("Cuenta no encontrada", 404);
    }

    if (account.transactions.length > 0) {
      throw new AppError("No puedes eliminar una cuenta con movimientos", 400);
    }

    await prisma.account.delete({ where: { id: accountId } });
    return { success: true };
  },
};
