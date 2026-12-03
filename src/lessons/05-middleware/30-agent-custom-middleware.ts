import { HumanMessage } from "@langchain/core/messages";
import { createAgent, createMiddleware } from "langchain";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 30: Custom middleware
 *
 * middleware = hook ที่แทรกเข้าไปใน agent loop
 * ตัวอย่างนี้ใช้ wrapModelCall เพื่อ log ทุกครั้งก่อนเรียกโมเดล
 *
 * hook อื่นที่ใช้บ่อย:
 * - beforeModel  → ปรับ prompt / ตัดข้อความก่อนเรียกโมเดล
 * - afterModel   → ตรวจคำตอบ / guardrail
 * - wrapToolCall → ดัก/แก้ arguments ก่อนรัน tool
 */

// ---------- ข้อ 1: เขียน audit middleware ----------
// สร้าง middleware ชื่อ "audit" ที่ log "[audit] กำลังเรียกโมเดล (messages: N)" ทุกครั้งก่อนเรียกโมเดล
// แนวทาง: createMiddleware({ name, wrapModelCall: async (request, handler) => ... }) — อย่าลืมคืนผลของ handler(request)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ใช้ middleware กับ agent ----------
// สร้าง agent (tools: []) ที่ใส่ middleware ข้อ 1 ถาม "สวัสดี ตอบสั้น ๆ ว่า hello" แล้วพิมพ์คำตอบ
// แนวทาง: ควรเห็นบรรทัด [audit] ก่อนคำตอบ
// 👉 เขียนโค้ดตรงนี้
