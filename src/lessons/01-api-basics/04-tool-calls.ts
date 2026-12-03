import { llmClient } from "../../configs/axios.config.js";
import { env } from "../../configs/env.config.js";
import { weatherArgsSchema, weatherTool } from "../../tools/weather.tool.js";

/**
 * Lesson 04: Tools (function calling) — ดูว่าโมเดล "ขอเรียก tool" อย่างไร
 *
 * ไอเดียสำคัญ:
 * - เราไม่ได้ส่งโค้ดของฟังก์ชันให้โมเดล
 * - เราให้แค่ "ชื่อ + คำอธิบาย + JSON Schema ของ arguments"
 * - โมเดลตอบกลับมาเป็น tool_calls = ความตั้งใจว่าจะเรียกฟังก์ชันอะไร ด้วย argument อะไร
 * - lesson นี้ยังไม่รันฟังก์ชันจริง (lesson 05 ค่อยรัน แล้วส่งผลกลับด้วย role "tool")
 *
 * tool ถูกแยกไว้ที่ src/tools/weather.tool.ts
 * ข้างในมี zod schema ของ arguments + object ที่ส่งให้โมเดล
 * (โมเดลเห็นแค่ชื่อ + description + schema ไม่เห็น implementation)
 */

// ---------- ข้อ 1: ส่ง tools ไปกับ request ----------
// ถาม "วันนี้อากาศที่กรุงเทพฯ เป็นยังไง" โดยแนบ weatherTool ให้โมเดลเลือกเอง
// แล้วพิมพ์ finish_reason, content และ tool_calls ของคำตอบ
// แนวทาง: body มี tools: [weatherTool] และ tool_choice: "auto"
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: อ่าน tool_calls ที่โมเดลตอบมา ----------
// พิมพ์ชื่อ tool, tool_call_id และ arguments ทั้งแบบ raw string และแบบหลัง parse
// ถ้าโมเดลไม่ได้เรียก tool ให้พิมพ์คำตอบที่โมเดลตอบเองแทน
// แนวทาง: arguments มาเป็น "string" ของ JSON — JSON.parse แล้ว validate ด้วย weatherArgsSchema
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: tool_choice: "auto" = โมเดลเลือกเอง ----------
// ถามคำถามที่ไม่เกี่ยวกับอากาศ (เช่น "2 + 2 เท่ากับเท่าไร") โดยยังแนบ tool เดิม แล้วดูว่าโมเดลตอบเอง
// แนวทาง: ดูว่า message.tool_calls ว่าง และ content มีคำตอบ
// 👉 เขียนโค้ดตรงนี้
