import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../generated/prisma/client.js";
import { env } from "./env.config.js";

/**
 * Prisma client กลาง
 *
 * Prisma 7 ต้องใช้ driver adapter (better-sqlite3) ต่อกับ SQLite
 * connection string มาจาก EXPENSE_DATABASE_URL ใน .env
 */
const adapter = new PrismaBetterSqlite3({ url: env.EXPENSE_DATABASE_URL });

export const prisma = new PrismaClient({ adapter });
