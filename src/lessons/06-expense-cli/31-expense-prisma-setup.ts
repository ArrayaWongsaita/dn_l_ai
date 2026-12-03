import { prisma } from "../../configs/prisma.config.js";

/**
 * Lesson 31: Prisma 7 + SQLite setup (Expense table)
 *
 * คำสั่งที่ใช้ครั้งแรก (รันไปแล้ว):
 *   pnpm add @prisma/client@7 @prisma/adapter-better-sqlite3@7
 *   pnpm add -D prisma@7 @types/better-sqlite3
 *   pnpm prisma migrate dev --name init
 *   pnpm prisma generate
 *
 * ไฟล์ที่เกี่ยวข้อง:
 *   prisma/schema.prisma    → model Expense
 *   prisma7.config.ts       → datasource url (EXPENSE_DATABASE_URL)
 *   src/configs/prisma.config.ts → PrismaClient + better-sqlite3 adapter
 */

// ---------- 1) เขียนข้อมูลจริงลง SQLite ----------
const created = await prisma.expense.create({
  data: {
    title: "กาแฟทดสอบ",
    amountSatang: 6500, // 65.00 บาท
    category: "food",
  },
});

console.log("created:", created);

// ---------- 2) อ่านกลับมา ----------
const rows = await prisma.expense.findMany({
  orderBy: { id: "desc" },
  take: 5,
});

console.log("\nrows:", rows);
console.log("จำนวนทั้งหมด:", await prisma.expense.count());

// ---------- 3) ลบข้อมูลทดสอบ ----------
await prisma.expense.delete({ where: { id: created.id } });
console.log("\nลบข้อมูลทดสอบแล้ว");
