import { HumanMessage } from "@langchain/core/messages";
import { createAgent } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";

/**
 * Lesson 17: Agent พื้นฐานด้วย createAgent
 *
 * Lesson 16 เราเขียน tool loop เอง (invoke → tool_calls → ToolMessage → invoke)
 * createAgent ห่อ loop นั้นให้ เหลือแค่:
 *   - model
 *   - tools
 *   - systemPrompt
 *
 * Agent จะเลือกเองว่าจะเรียก tool กี่ครั้ง วนจนได้คำตอบสุดท้าย
 */

// ---------- ข้อ 1: สร้าง agent ----------
// สร้าง agent ที่ใช้ llm, มี calculateTool และ systemPrompt ที่สั่งให้เรียก calculate ทุกครั้งที่มีการคำนวณ
// แนวทาง: createAgent({ model, tools, systemPrompt })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: invoke แล้วดูทุก message ใน loop ----------
// ถาม "123 * 45 เท่ากับเท่าไร" แล้วพิมพ์ทุก message เป็น [type] text และคำตอบสุดท้าย
// ควรเห็นลำดับ human → ai(tool_calls) → tool → ai(คำตอบ)
// แนวทาง: agent.invoke({ messages: [...] }) คืน result.messages
// 👉 เขียนโค้ดตรงนี้
