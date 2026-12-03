import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { BaseMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 11: Messages & history
 *
 * เทียบกับ lesson 02 (role ใน axios):
 * - role "system"    → SystemMessage
 * - role "user"      → HumanMessage
 * - role "assistant" → AIMessage
 *
 * โมเดลไม่มีความจำระหว่าง request เหมือนเดิม
 * ต้องเก็บ history แล้วส่งไปทุกครั้ง
 */

const messages: BaseMessage[] = [
  new SystemMessage("คุณเป็นครูสอนภาษาไทย ตอบสั้น ๆ"),
  new HumanMessage("ฉันชื่อนนท์"),
];

// ---------- รอบที่ 1 ----------
const first = await llm.invoke(messages);
console.log("AI:", first.text);

// ---------- เก็บคำตอบลง history แล้วถามต่อ ----------
messages.push(new AIMessage(first.text));
messages.push(new HumanMessage("ฉันชื่ออะไร"));

const second = await llm.invoke(messages);
console.log("AI:", second.text);
