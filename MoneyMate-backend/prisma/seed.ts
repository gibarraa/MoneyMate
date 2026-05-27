import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import {
  AccountType,
  CategoryType,
  RecurringFrequency,
  TransactionType,
} from "@prisma/client";
import { connectMongo } from "../src/config/mongo.js";
import { prisma } from "../src/config/prisma.js";
import { ActivityLog } from "../src/models/mongo/ActivityLog.js";
import { AIRecommendation } from "../src/models/mongo/AIRecommendation.js";
import { Notification } from "../src/models/mongo/Notification.js";
import { SpendingPattern } from "../src/models/mongo/SpendingPattern.js";
import { budgetService } from "../src/services/budget.service.js";
import { goalService } from "../src/services/goal.service.js";
import { recommendationService } from "../src/services/mongo/recommendation.service.js";
import { notificationService } from "../src/services/mongo/notification.service.js";
import { spendingPatternService } from "../src/services/mongo/spendingPattern.service.js";
import { reportService } from "../src/services/report.service.js";
import { transactionService } from "../src/services/transaction.service.js";

const demoEmail = "demo@moneymate.app";
const demoPassword = "123456";

const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

const monthsAgo = (months: number, day = 12) =>
  new Date(new Date().getFullYear(), new Date().getMonth() - months, day, 12);

const categories = [
  {
    id: "salary",
    name: "Sueldo",
    type: CategoryType.income,
    icon: "wallet",
    color: "#7de3d6",
  },
  {
    id: "freelance",
    name: "Freelance",
    type: CategoryType.income,
    icon: "sparkles",
    color: "#5dc7ff",
  },
  {
    id: "food",
    name: "Comida",
    type: CategoryType.expense,
    icon: "utensils",
    color: "#78dbc6",
  },
  {
    id: "transport",
    name: "Transporte",
    type: CategoryType.expense,
    icon: "car",
    color: "#4fb7df",
  },
  {
    id: "leisure",
    name: "Entretenimiento",
    type: CategoryType.expense,
    icon: "music",
    color: "#80d5c4",
  },
  {
    id: "services",
    name: "Servicios",
    type: CategoryType.expense,
    icon: "bolt",
    color: "#5ac6c1",
  },
  {
    id: "health",
    name: "Salud",
    type: CategoryType.expense,
    icon: "heart",
    color: "#7ce7cf",
  },
  {
    id: "savings",
    name: "Ahorro",
    type: CategoryType.expense,
    icon: "target",
    color: "#47d7b9",
  },
];

const ensureCategories = async () => {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { id: category.id },
      update: {
        name: category.name,
        type: category.type,
        icon: category.icon,
        color: category.color,
      },
      create: category,
    });
  }
};

const createAccount = async (
  userId: string,
  name: string,
  type: AccountType,
) => {
  return prisma.account.create({
    data: { userId, name, type, balance: 0 },
  });
};

const seedTransactions = async (userId: string, accountIds: Record<string, string>) => {
  const entries = [
    {
      accountId: accountIds.main,
      categoryId: "salary",
      amount: 18700,
      type: TransactionType.income,
      description: "Pago quincenal",
      date: daysAgo(18),
    },
    {
      accountId: accountIds.main,
      categoryId: "salary",
      amount: 18500,
      type: TransactionType.income,
      description: "Pago quincenal",
      date: daysAgo(2),
    },
    {
      accountId: accountIds.main,
      categoryId: "freelance",
      amount: 2300,
      type: TransactionType.income,
      description: "Proyecto UI",
      date: daysAgo(9),
    },
    {
      accountId: accountIds.main,
      categoryId: "food",
      amount: 820,
      type: TransactionType.expense,
      description: "Super semanal",
      date: daysAgo(1),
    },
    {
      accountId: accountIds.wallet,
      categoryId: "transport",
      amount: 490,
      type: TransactionType.expense,
      description: "Gasolina",
      date: daysAgo(4),
    },
    {
      accountId: accountIds.wallet,
      categoryId: "leisure",
      amount: 680,
      type: TransactionType.expense,
      description: "Cena",
      date: daysAgo(10),
    },
    {
      accountId: accountIds.main,
      categoryId: "services",
      amount: 1250,
      type: TransactionType.expense,
      description: "Internet",
      date: daysAgo(16),
    },
    {
      accountId: accountIds.cash,
      categoryId: "food",
      amount: 340,
      type: TransactionType.expense,
      description: "Cafe y cowork",
      date: daysAgo(22),
    },
    {
      accountId: accountIds.main,
      categoryId: "salary",
      amount: 18100,
      type: TransactionType.income,
      description: "Pago quincenal",
      date: monthsAgo(1, 20),
    },
    {
      accountId: accountIds.main,
      categoryId: "freelance",
      amount: 1600,
      type: TransactionType.income,
      description: "Landing page",
      date: monthsAgo(2, 16),
    },
    {
      accountId: accountIds.wallet,
      categoryId: "food",
      amount: 720,
      type: TransactionType.expense,
      description: "Comida fuera",
      date: monthsAgo(1, 12),
    },
    {
      accountId: accountIds.cash,
      categoryId: "health",
      amount: 560,
      type: TransactionType.expense,
      description: "Farmacia",
      date: monthsAgo(2, 7),
    },
  ];

  for (const entry of entries) {
    await transactionService.create(userId, {
      ...entry,
      date: entry.date.toISOString(),
    });
  }
};

const main = async () => {
  await prisma.$connect();
  await connectMongo().catch(() => null);

  await ensureCategories();

  const password = await bcrypt.hash(demoPassword, 10);
  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {
      name: "Demo MoneyMate",
      password,
    },
    create: {
      name: "Demo MoneyMate",
      email: demoEmail,
      password,
    },
  });

  await Promise.all([
    prisma.report.deleteMany({ where: { userId: user.id } }),
    prisma.recurringPayment.deleteMany({ where: { userId: user.id } }),
    prisma.budget.deleteMany({ where: { userId: user.id } }),
    prisma.transaction.deleteMany({ where: { userId: user.id } }),
    prisma.savingsGoal.deleteMany({ where: { userId: user.id } }),
    ActivityLog.deleteMany({ userId: user.id }),
    AIRecommendation.deleteMany({ userId: user.id }),
    Notification.deleteMany({ userId: user.id }),
    SpendingPattern.deleteMany({ userId: user.id }),
  ]);

  await prisma.account.deleteMany({ where: { userId: user.id } });

  const [mainAccount, walletAccount, cashAccount] = await Promise.all([
    createAccount(user.id, "Cuenta principal", AccountType.debit),
    createAccount(user.id, "Wallet digital", AccountType.credit),
    createAccount(user.id, "Efectivo", AccountType.cash),
  ]);

  await seedTransactions(user.id, {
    main: mainAccount.id,
    wallet: walletAccount.id,
    cash: cashAccount.id,
  });

  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  await Promise.all([
    budgetService.create(user.id, {
      categoryId: "food",
      limit: 4200,
      month: currentMonth,
      year: currentYear,
    }),
    budgetService.create(user.id, {
      categoryId: "transport",
      limit: 1800,
      month: currentMonth,
      year: currentYear,
    }),
    budgetService.create(user.id, {
      categoryId: "leisure",
      limit: 2500,
      month: currentMonth,
      year: currentYear,
    }),
    goalService.create(user.id, {
      title: "Comprar laptop",
      description: "Renovar equipo de trabajo",
      targetAmount: 25000,
      savedAmount: 12800,
      deadline: new Date(new Date().getFullYear(), 8, 30).toISOString(),
    }),
    goalService.create(user.id, {
      title: "Fondo de emergencia",
      description: "Cubrir tres meses de gastos",
      targetAmount: 60000,
      savedAmount: 29200,
      deadline: new Date(new Date().getFullYear(), 11, 15).toISOString(),
    }),
  ]);

  await prisma.recurringPayment.createMany({
    data: [
      {
        userId: user.id,
        title: "Internet hogar",
        amount: 1250,
        frequency: RecurringFrequency.monthly,
        nextPayment: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 5),
      },
      {
        userId: user.id,
        title: "Ahorro automatico",
        amount: 2000,
        frequency: RecurringFrequency.monthly,
        nextPayment: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1),
      },
    ],
  });

  await Promise.all([
    reportService.generate(user.id),
    spendingPatternService.generate(user.id),
    recommendationService.refresh(user.id),
    notificationService.refresh(user.id),
    ActivityLog.create({
      userId: user.id,
      action: "seed.ready",
      description: "Datos demo inicializados",
      metadata: { email: demoEmail },
    }),
  ]);

  console.log("Seed completed");
  console.log(`Demo user: ${demoEmail}`);
  console.log(`Demo password: ${demoPassword}`);
};

main()
  .catch((error) => {
    console.error("Seed failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close().catch(() => null);
    await prisma.$disconnect().catch(() => null);
  });
