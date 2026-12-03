import { HumanMessage } from "@langchain/core/messages";
import { createDeepAgent } from "deepagents";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";

/**
 * Lesson 90: Deep Agents เบื้องต้น
 *
 * Deep Agents = agent harness ที่เพิ่มความสามารถเหนือ createAgent:
 * - virtual filesystem (write_file/read_file)
 * - subagents (tool task)
 * - context summarization
 *
 * หมายเหตุ: ใน deepagents 1.17 การวางแผน (write_todos) ไม่ได้เปิดเป็นค่าเริ่มต้นแล้ว
 * ต้องเพิ่ม todoListMiddleware() เอง (ดู lesson 91)
 *
 * เริ่มจาก basic ก่อน: model + tools + systemPrompt
 */

// ---------- ข้อ 1: สร้าง deep agent ----------
// สร้าง deep agent ที่ใช้ llm, มี calculateTool และ systemPrompt ภาษาไทยตอบสั้น ๆ
// แนวทาง: await createDeepAgent({ model, tools, systemPrompt }) — สังเกตว่าต้อง await
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: invoke ----------
// ขอ "ช่วยคำนวณ 123 * 45 แล้วสรุปสั้น ๆ" แล้วพิมพ์จำนวน messages และคำตอบสุดท้าย
// แนวทาง: invoke เหมือน agent ของ createAgent
// 👉 เขียนโค้ดตรงนี้
