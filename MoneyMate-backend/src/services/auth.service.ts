import bcrypt from "bcryptjs";
import { AccountType } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/appError.js";
import { generateToken } from "../utils/generateToken.js";

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const authService = {
  async register(input: { name?: string; email?: string; password?: string }) {
    const { name, email, password } = input;

    if (!name || !email || !password) {
      throw new AppError("Faltan campos obligatorios", 400);
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      throw new AppError("El correo ya está registrado", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        accounts: {
          create: {
            name: "Cuenta principal",
            type: AccountType.cash,
            balance: 0,
          },
        },
      },
      select: publicUserSelect,
    });

    return {
      token: generateToken(user.id),
      user,
    };
  },

  async login(input: { email?: string; password?: string }) {
    const { email, password } = input;

    if (!email || !password) {
      throw new AppError("Faltan campos obligatorios", 400);
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      throw new AppError("Credenciales inválidas", 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new AppError("Credenciales inválidas", 401);
    }

    return {
      token: generateToken(user.id),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  },

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: publicUserSelect,
    });

    if (!user) {
      throw new AppError("Usuario no encontrado", 404);
    }

    return user;
  },
};
