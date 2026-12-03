import "dotenv/config";
import { defineConfig } from "prisma/config";

const databaseUrl = process.env["EXPENSE_DATABASE_URL"];

if (!databaseUrl) {
  throw new Error("ยังไม่ได้ตั้งค่า EXPENSE_DATABASE_URL ใน .env");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: databaseUrl,
  },
});
