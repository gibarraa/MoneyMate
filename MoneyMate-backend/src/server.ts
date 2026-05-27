import { connectMongo } from "./config/mongo.js";
import { prisma } from "./config/prisma.js";
import { env } from "./config/env.js";
import { app } from "./app.js";

const startServer = async () => {
  await prisma.$connect();
  await connectMongo();

  app.listen(env.port, () => {
    console.log(`MoneyMate backend listening on port ${env.port}`);
  });
};

startServer().catch(async (error) => {
  console.error("Failed to start MoneyMate backend", error);
  await prisma.$disconnect().catch(() => null);
  process.exit(1);
});
