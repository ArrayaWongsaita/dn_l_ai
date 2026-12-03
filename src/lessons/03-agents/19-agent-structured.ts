import { HumanMessage } from "@langchain/core/messages";
import { createAgent } from "langchain";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";

/**
 * Lesson 19: Structured output จาก agent
 *
 * Lesson 13 ใช้ withStructuredOutput() กับ model ตรง ๆ
 * lesson นี้ให้ agent ทำงาน (เรียก tool) แล้วคืนผลเป็น object ตาม schema
 *
 * responseFormat = สัญญาว่าคำตอบสุดท้ายต้องหน้าตาอย่างไร
 * result.structuredResponse = object ที่ validate แล้ว
 */

// ---------- ข้อ 1: schema ของคำตอบสุดท้าย ----------
// คำตอบต้องมี expression (string), result (number), explanation (string) พร้อม .describe()
// แนวทาง: z.object({ ... })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: agent ที่คืน structured output ----------
// สร้าง agent ที่มี calculateTool และบังคับรูปคำตอบด้วย schema ข้อ 1
// ถาม "ช่วยคำนวณ 123 * 45 แล้วอธิบายให้ฟังหน่อย" แล้วพิมพ์ object ที่ได้ และข้อความสุดท้าย
// แนวทาง: option responseFormat ของ createAgent — ผลอยู่ใน result.structuredResponse
// 👉 เขียนโค้ดตรงนี้
