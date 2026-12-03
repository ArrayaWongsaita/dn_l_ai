import { HumanMessage } from "@langchain/core/messages";
import { createAgent } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import {
  expenseInputSchema,
  summarizeExpenses,
} from "../../services/expense.service.js";
import { summarizeExpensesTool } from "../../tools/expense.tool.js";

/**
 * Lesson 37: รายงานสรุป + validation
 *
 * - summarizeExpenses() ใช้ Prisma groupBy
 * - agent เรียก summarize_expenses tool เพื่อตอบเป็นภาษาไทย
 * - ตรวจ input ที่ผิดด้วย zod ก่อนถึง DB
 */

// ---------- 1) validation ด้วย zod ----------
const invalid = expenseInputSchema.safeParse({
  title: "",
  amountBaht: -5,
});

console.log("invalid input →", invalid.success);
if (!invalid.success) {
  console.log(
    "problems:",
    invalid.error.issues.map((issue) => issue.message),
  );
}

// ---------- 2) สรุปจาก service ตรง ๆ ----------
console.log("\nsummary (raw):", await summarizeExpenses());

// ---------- 3) ให้ agent เรียก tool และตอบเป็นภาษาไทย ----------
const agent = createAgent({
  model: llm,
  tools: [summarizeExpensesTool],
  systemPrompt:
    "คุณเป็นผู้ช่วยสรุปรายจ่ายภาษาไทย ใช้ summarize_expenses เมื่อถูกถามยอดรวม",
});

const result = await agent.invoke({
  messages: [new HumanMessage("สรุปรายจ่ายทั้งหมดแยกตามหมวดหมู่ให้หน่อย")],
});

console.log("\nAI:", result.messages.at(-1)?.text);
