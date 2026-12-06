import { tool } from "@langchain/core/tools";
import z from "zod";
import type { Expense } from "../../generated/prisma/client.js";
import {
  addExpense,
  deleteExpense,
  expenseInputSchema,
  listExpenses,
  summarizeExpenses,
  updateExpense,
} from "../services/expense.service.js";

/**
 * Expense tools สำหรับให้ AI เรียก
 *
 * ทุก tool คืน object ที่อ่านง่าย (amountBaht) ไม่ใช่สตางค์ดิบ
 *
 * tool ที่คืน array ต้อง JSON.stringify เอง: ถ้าคืน [] เปล่า ๆ LangChain จะตีเป็น
 * content blocks (every() บน array ว่างเป็น true) แล้วส่ง tool message
 * `content: []` ซึ่งทำให้ gateway บางตัวตอบ 400
 */

function formatExpense(row: Expense) {
  return {
    id: row.id,
    title: row.title,
    amountBaht: row.amountSatang / 100,
    category: row.category,
    spentAt: row.spentAt.toISOString(),
  };
}

export const addExpenseTool = tool(
  async (input) => formatExpense(await addExpense(input)),
  {
    name: "add_expense",
    description: "เพิ่มรายการรายจ่ายใหม่",
    schema: expenseInputSchema,
  },
);

export const listExpensesTool = tool(
  async (input) =>
    JSON.stringify((await listExpenses(input)).map(formatExpense)),
  {
    name: "list_expenses",
    description: "ดูรายการรายจ่ายล่าสุด",
    schema: z.object({
      limit: z.number().int().positive().optional().describe("จำนวนรายการ"),
      category: z.string().optional().describe("กรองตามหมวดหมู่"),
    }),
  },
);

export const updateExpenseTool = tool(
  async ({ id, ...input }) => formatExpense(await updateExpense(id, input)),
  {
    name: "update_expense",
    description: "แก้ไขรายการรายจ่าย (ระบุ id)",
    schema: z.object({
      id: z.number().int().positive().describe("id ของรายการ"),
      title: z.string().min(1).optional(),
      amountBaht: z.number().positive().optional(),
      category: z.string().optional(),
    }),
  },
);

export const deleteExpenseTool = tool(
  async ({ id }) => formatExpense(await deleteExpense(id)),
  {
    name: "delete_expense",
    description: "ลบรายการรายจ่าย (ต้องระบุ id)",
    schema: z.object({
      id: z.number().int().positive().describe("id ของรายการที่ต้องการลบ"),
    }),
  },
);

export const summarizeExpensesTool = tool(
  async () => JSON.stringify(await summarizeExpenses()),
  {
    name: "summarize_expenses",
    description: "สรุปรายจ่ายรวมแยกตามหมวดหมู่",
    schema: z.object({}),
  },
);

export const expenseTools = [
  addExpenseTool,
  listExpensesTool,
  updateExpenseTool,
  deleteExpenseTool,
  summarizeExpensesTool,
];
