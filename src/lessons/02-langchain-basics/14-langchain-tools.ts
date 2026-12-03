import { HumanMessage } from "@langchain/core/messages";
import type { BaseMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";

/**
 * Lesson 14: Tools ด้วย LangChain
 *
 * เทียบกับ lesson 04-05:
 * - 04-05 เขียน schema + tool loop เอง
 * - 14 ใช้ tool() + bindTools() + ToolMessage
 *
 * flow เดิม: user → AI ขอเรียก tool → เรารัน → ส่ง ToolMessage กลับ → AI ตอบ
 */

// ---------- ข้อ 1: รอบที่ 1 — โมเดลขอเรียก tool ----------
// ผูก calculateTool เข้ากับโมเดล แล้วถาม "123 * 45 เท่ากับเท่าไร" พิมพ์ tool_calls ที่ได้
// ถ้าโมเดลไม่ได้เรียก tool ให้ throw error
// แนวทาง: llm.bindTools([...]) — tool call อยู่ใน response.tool_calls
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: รัน tool จริง ----------
// ส่ง ToolCall ทั้งก้อนให้ tool แล้วพิมพ์ ToolMessage ที่ได้
// แนวทาง: calculateTool.invoke(toolCall) ดึง args + ตรวจ schema + คืน ToolMessage ให้เลย
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: รอบที่ 2 — ส่งผลกลับให้โมเดล ----------
// ต่อ history ให้ถูกลำดับ แล้วเรียกโมเดลอีกรอบ พิมพ์คำตอบสุดท้าย
// แนวทาง: ลำดับคือ HumanMessage → AIMessage (ที่มี tool_calls) → ToolMessage
// 👉 เขียนโค้ดตรงนี้
