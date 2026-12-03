import { HumanMessage } from "@langchain/core/messages";
import { createAgent, piiMiddleware } from "langchain";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 74: Guardrails — PII
 *
 * ก่อนส่งข้อความเข้าโมเดล ควร redact ข้อมูลส่วนบุคคล
 * และ redact คำตอบก่อนแสดงให้ผู้ใช้ถ้าจำเป็น
 *
 * piiMiddleware รองรับ email / credit_card / ip / mac_address / url
 * และ custom detector (regex/function)
 */

const emailGuard = piiMiddleware("email", {
  strategy: "redact",
  applyToInput: true,
  applyToOutput: true,
});

const agent = createAgent({
  model: llm,
  tools: [],
  systemPrompt: "คุณเป็นผู้ช่วยที่ตอบสั้น ๆ",
  middleware: [emailGuard],
});

const result = await agent.invoke({
  messages: [
    new HumanMessage(
      "อีเมลของฉันคือ somchai@example.com ช่วยยืนยันว่าคุณเห็นอีเมลอะไร",
    ),
  ],
});

console.log("AI:", result.messages.at(-1)?.text);

// สังเกตว่า email ถูกแทนด้วย [REDACTED_EMAIL] ก่อนถึงโมเดล
// และถ้าโมเดลพยายามสะท้อนกลับมา ก็จะถูก redact ที่ output ด้วย
