import mongoose from "mongoose";
import { env } from "./env.js";

let isConnected = false;

export const connectMongo = async () => {
  if (isConnected) {
    return mongoose.connection;
  }

  await mongoose.connect(env.mongoUri, {
    dbName: "moneymate",
  });

  isConnected = true;
  return mongoose.connection;
};
