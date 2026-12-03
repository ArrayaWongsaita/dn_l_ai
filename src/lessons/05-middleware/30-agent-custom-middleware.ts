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

const auditMiddleware = createMiddleware({
  name: "audit",
  wrapModelCall: async (request, handler) => {
    console.log(
      `[audit] กำลังเรียกโมเดล (messages: ${request.messages.length})`,
    );
    return handler(request);
  },
});

const agent = createAgent({
  model: llm,
  tools: [],
  systemPrompt: "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ",
  middleware: [auditMiddleware],
});

const result = await agent.invoke({
  messages: [new HumanMessage("สวัสดี ตอบสั้น ๆ ว่า hello")],
});

console.log("AI:", result.messages.at(-1)?.text);
