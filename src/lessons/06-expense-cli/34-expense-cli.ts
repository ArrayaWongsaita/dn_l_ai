import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { HumanMessage } from "@langchain/core/messages";
import { MemorySaver } from "@langchain/langgraph";
import { createAgent } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { expenseTools } from "../../tools/expense.tool.js";

/**
 * Lesson 34: Expense CLI (ยังไม่มี permission ตอนลบ)
 *
 * agent มี CRUD ครบ → สั่งด้วยภาษาธรรมชาติได้
 * แต่ delete_expense ทำงานทันทีโดยไม่ถาม → ใช้เป็นบทเปรียบเทียบกับ 35-36
 *
 * รัน: pnpm run 34
 * พิมพ์ exit เพื่อออก
 */

// ---------- ข้อ 1: agent จดรายจ่าย ----------
// สร้าง agent ที่มี expenseTools ทั้งหมด + MemorySaver
// systemPrompt: ผู้ช่วยจดรายจ่ายภาษาไทย ตอบสั้น แปลงจำนวนเงินเป็นตัวเลขบาท ใช้ summarize_expenses เมื่อถามยอดรวม
// แนวทาง: createAgent({ model, tools: expenseTools, systemPrompt, checkpointer })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: CLI loop ----------
// วนรับข้อความจาก terminal จนพิมพ์ exit/quit แล้วส่งให้ agent ใน thread เดียวกัน พิมพ์ "AI: ..."
// แนวทาง: readline.createInterface({ input: stdin, output: stdout }) — ส่งแค่ HumanMessage ใหม่ (memory โหลด history ให้)
// 👉 เขียนโค้ดตรงนี้
