import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { HumanMessage } from "@langchain/core/messages";
import { Command, MemorySaver } from "@langchain/langgraph";
import { createAgent, humanInTheLoopMiddleware } from "langchain";
import type { Decision, HITLRequest } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { prisma } from "../../configs/prisma.config.js";
import { expenseTools } from "../../tools/expense.tool.js";
import { addExpense } from "../../services/expense.service.js";

/**
 * Lesson 36: CLI จริง — ถาม y/n ก่อนลบ
 *
 * ใช้ humanInTheLoopMiddleware (batched mode)
 * เมื่อ agent pause จะมี __interrupt__ ที่บอก actionRequests
 * เราแสดงรายละเอียด แล้ว resume ด้วย decisions ตามลำดับ
 *
 * รัน: pnpm run 36
 * decision types อื่น (edit/respond) ดู lesson 29
 */

const hitlMiddleware = humanInTheLoopMiddleware({
  interruptOn: {
    delete_expense: {
      allowedDecisions: ["approve", "reject"],
      description: "⚠️ ต้องอนุมัติก่อนลบรายการ",
    },
  },
});

const agent = createAgent({
  model: llm,
  tools: expenseTools,
  systemPrompt:
    "คุณเป็นผู้ช่วยจดรายจ่ายภาษาไทย ใช้ delete_expense เมื่อถูกขอให้ลบ",
  middleware: [hitlMiddleware],
  checkpointer: new MemorySaver(),
});

const config = { configurable: { thread_id: "expense-cli-hitl" } };
const rl = readline.createInterface({ input: stdin, output: stdout });

// สร้างรายการตัวอย่างไว้ให้ลองลบ
const seeded = await addExpense({
  title: "กาแฟสำหรับทดสอบลบ",
  amountBaht: 65,
  category: "food",
});

console.log(`ตัวอย่างรายการ id=${seeded.id} (กาแฟ 65 บาท)`);
console.log('พิมพ์ "ลบรายการ id ' + seeded.id + '" เพื่อทดสอบ\n');

// ---------- ข้อ 1: runTurn — ถาม y/n ก่อนลบ ----------
// เขียน async function runTurn(input: string):
//   - invoke agent ด้วยข้อความของผู้ใช้
//   - ตราบใดที่ยังมี __interrupt__ ให้แสดงชื่อ tool + args ของทุก actionRequest แล้วถาม "อนุมัติ? (y/n)"
//   - y → approve, อื่น ๆ → reject พร้อมเหตุผล แล้ว resume ด้วย decisions ตามลำดับ
//   - จบแล้วพิมพ์ "AI: ..."
// แนวทาง: interrupt.value เป็น HITLRequest ({ actionRequests, reviewConfigs }) — decisions เป็น Decision[]
// 👉 เขียนโค้ดตรงนี้

console.log('Expense CLI (HITL) พร้อมแล้ว — พิมพ์ "exit" เพื่อออก\n');

// ---------- ข้อ 2: CLI loop ----------
// วนรับข้อความ (ข้ามบรรทัดว่าง) จนพิมพ์ exit/quit หรือ stdin ปิด แล้วส่งแต่ละข้อความให้ runTurn
// แนวทาง: rl.question("คุณ: ") ใน try/catch เหมือน lesson 34
// 👉 เขียนโค้ดตรงนี้

rl.close();

// เก็บกวาด: ลบรายการตัวอย่าง ถ้ายังไม่ได้ถูกลบระหว่างทดสอบ
await prisma.expense.deleteMany({ where: { id: seeded.id } });
