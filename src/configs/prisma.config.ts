import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../generated/prisma/client.js";

/**
 * Prisma client กลาง
 *
 * Prisma 7 ต้องใช้ driver adapter (better-sqlite3) ต่อกับ SQLite
 * connection string มาจาก EXPENSE_DATABASE_URL ใน .env
 */
const connectionString = process.env.EXPENSE_DATABASE_URL;

if (!connectionString) {
  throw new Error("ยังไม่ได้ตั้งค่า EXPENSE_DATABASE_URL ใน .env");
}

const adapter = new PrismaBetterSqlite3({ url: connectionString });

export const prisma = new PrismaClient({ adapter });
