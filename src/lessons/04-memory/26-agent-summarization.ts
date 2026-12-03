import { HumanMessage } from "@langchain/core/messages";
import { MemorySaver } from "@langchain/langgraph";
import { createAgent, summarizationMiddleware } from "langchain";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 26: summarizationMiddleware
 *
 * เมื่อ history ยาวเกิน budget การตัดทิ้งเฉย ๆ จะทำให้ลืมเรื่องสำคัญ
 * summarizationMiddleware จะสรุปข้อความเก่าแล้วเก็บ summary ไว้แทน
 *
 * trigger = เมื่อไรจะสรุป (tokens / messages)
 * keep    = เก็บข้อความล่าสุดกี่ข้อความ
 */

// ---------- ข้อ 1: ตั้งค่า summarizationMiddleware ----------
// ให้สรุปเมื่อ history เกิน 300 tokens และเก็บข้อความล่าสุดไว้ 4 ข้อความ
// แนวทาง: summarizationMiddleware({ model, trigger, keep })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: agent ที่ใช้ middleware ----------
// สร้าง agent (tools: [], มี MemorySaver) ที่ใส่ middleware ข้อ 1
// แนวทาง: option middleware: [...]
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: ส่ง history ยาว ๆ ----------
// จำลองประวัติ 10 คู่ (human ยาว ๆ + assistant สั้น ๆ) โดยไม่ต้องเรียก API หลายรอบ
// แล้วถาม "สรุปสั้น ๆ ว่าฉันคุยเรื่องอะไรไปบ้าง" พิมพ์คำตอบ, จำนวน messages หลังสรุป และ 3 message แรก
// แนวทาง: Array.from({ length: 10 }, ...) .flat() — message แรกหลังสรุปควรเป็น summary
// 👉 เขียนโค้ดตรงนี้
