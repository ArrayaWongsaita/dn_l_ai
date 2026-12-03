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

// ---------- ข้อ 1: เขียนข้อมูลจริงลง SQLite ----------
// สร้าง expense { title: "กาแฟทดสอบ", amountSatang: 6500 (= 65.00 บาท), category: "food" } แล้วพิมพ์ผล
// แนวทาง: prisma.expense.create({ data })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: อ่านกลับมา ----------
// อ่าน 5 รายการล่าสุด (id มากไปน้อย) แล้วพิมพ์ พร้อมจำนวนรายการทั้งหมด
// แนวทาง: findMany({ orderBy, take }) และ count()
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: ลบข้อมูลทดสอบ ----------
// ลบรายการที่สร้างในข้อ 1 ทิ้ง ไม่ให้ DB รก
// แนวทาง: delete({ where: { id } })
// 👉 เขียนโค้ดตรงนี้
