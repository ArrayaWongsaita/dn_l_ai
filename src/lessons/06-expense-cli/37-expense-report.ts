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

// ---------- ข้อ 1: validation ด้วย zod ----------
// ตรวจ input ที่ผิด { title: "", amountBaht: -5 } ก่อนถึง DB แล้วพิมพ์ว่าผ่านไหม + ข้อความของทุกปัญหา
// แนวทาง: expenseInputSchema.safeParse(...) — ปัญหาอยู่ใน error.issues
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: สรุปจาก service ตรง ๆ ----------
// พิมพ์ผลของ summarizeExpenses() ดิบ ๆ
// แนวทาง: ฟังก์ชันนี้ใช้ Prisma groupBy อยู่ข้างใน
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: ให้ agent ตอบเป็นภาษาไทย ----------
// สร้าง agent ที่มีแค่ summarizeExpensesTool แล้วถาม "สรุปรายจ่ายทั้งหมดแยกตามหมวดหมู่ให้หน่อย"
// แนวทาง: systemPrompt บอกให้ใช้ summarize_expenses เมื่อถูกถามยอดรวม
// 👉 เขียนโค้ดตรงนี้
