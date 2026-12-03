import z from "zod";
import { prisma } from "../configs/prisma.config.js";

/**
 * Expense CRUD service
 *
 * เก็บเงินเป็น "สตางค์" (integer) เพื่อเลี่ยง floating point
 * ผู้ใช้กรอกเป็นบาท → แปลงเป็นสตางค์ตอนบันทึก
 */

export const expenseInputSchema = z.object({
  title: z.string().min(1).describe("ชื่อรายการ"),
  amountBaht: z.number().positive().describe("จำนวนเงินเป็นบาท"),
  category: z.string().min(1).optional().describe("หมวดหมู่"),
  spentAt: z.iso.datetime().optional().describe("วันที่ใช้จ่าย (ISO)"),
});

export type ExpenseInput = z.infer<typeof expenseInputSchema>;

const toSatang = (baht: number) => Math.round(baht * 100);

export async function addExpense(input: ExpenseInput) {
  return prisma.expense.create({
    data: {
      title: input.title,
      amountSatang: toSatang(input.amountBaht),
      ...(input.category ? { category: input.category } : {}),
      ...(input.spentAt ? { spentAt: new Date(input.spentAt) } : {}),
    },
  });
}

export async function listExpenses(
  options: { limit?: number; category?: string } = {},
) {
  return prisma.expense.findMany({
    where: options.category ? { category: options.category } : {},
    orderBy: { spentAt: "desc" },
    take: options.limit ?? 20,
  });
}

export async function updateExpense(id: number, input: Partial<ExpenseInput>) {
  // field ที่เป็น undefined Prisma จะข้ามให้ (ไม่แก้ค่าเดิม)
  return prisma.expense.update({
    where: { id },
    data: {
      title: input.title,
      category: input.category,
      amountSatang:
        input.amountBaht === undefined ? undefined : toSatang(input.amountBaht),
      spentAt: input.spentAt === undefined ? undefined : new Date(input.spentAt),
    },
  });
}

export async function deleteExpense(id: number) {
  return prisma.expense.delete({ where: { id } });
}

export async function summarizeExpenses() {
  const grouped = await prisma.expense.groupBy({
    by: ["category"],
    _sum: { amountSatang: true },
  });

  return grouped.map((item) => ({
    category: item.category ?? "ไม่ระบุ",
    totalBaht: (item._sum.amountSatang ?? 0) / 100,
  }));
}
