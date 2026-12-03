import { HumanMessage } from "@langchain/core/messages";
import { Command, MemorySaver } from "@langchain/langgraph";
import { createAgent, humanInTheLoopMiddleware } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { prisma } from "../../configs/prisma.config.js";
import { expenseTools } from "../../tools/expense.tool.js";
import {
  addExpense,
  listExpenses,
} from "../../services/expense.service.js";

/**
 * Lesson 35: Expense CLI + ขออนุมัติก่อนลบ
 *
 * เพิ่ม humanInTheLoopMiddleware เฉพาะ delete_expense
 * - add / list / update ทำงานทันที
 * - delete ต้อง approve ก่อน
 *
 * บทนี้เป็นแบบ scripted: สร้างรายการ → สั่งลบ → approve
 * บท 36 จะทำ CLI จริงที่ถาม y/n
 */

const seeded = await addExpense({
  title: "รายการทดสอบลบ",
  amountBaht: 50,
  category: "test",
});

// ---------- ข้อ 1: HITL เฉพาะ delete_expense ----------
// ให้ delete_expense ต้องอนุมัติก่อน (approve / reject) ส่วน tool อื่นทำงานทันที
// แล้วสร้าง agent ที่มี expenseTools + middleware นี้ + MemorySaver
// แนวทาง: humanInTheLoopMiddleware({ interruptOn: { delete_expense: {...} } })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ขอลบ → ถูก pause → approve ----------
// ขอ "ลบรายการ id <seeded.id> ให้หน่อย"
// ถ้าไม่มี __interrupt__ (โมเดลไม่ได้เรียก delete) ให้พิมพ์คำตอบแล้วห้าม resume
// ถ้ามี ให้พิมพ์ interrupt แล้ว approve พิมพ์คำตอบสุดท้าย
// แนวทาง: new Command({ resume: { decisions: [...] } }) ด้วย config เดิม
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: เก็บกวาด ----------
// ลบรายการตัวอย่างถ้ายังเหลือ (ใช้ deleteMany จะไม่ error ถ้าไม่มีแล้ว) แล้วพิมพ์รายการที่ยังเหลือ
// แนวทาง: prisma.expense.deleteMany({ where: { id } }) และ listExpenses({ limit: 5 })
// 👉 เขียนโค้ดตรงนี้
