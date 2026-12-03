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

const agent = await createDeepAgent({
  model: llm,
  tools: [calculateTool],
  systemPrompt:
    "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ และใช้ tool calculate เมื่อต้องคำนวณ",
});

const result = await agent.invoke({
  messages: [new HumanMessage("ช่วยคำนวณ 123 * 45 แล้วสรุปสั้น ๆ")],
});

console.log("messages:", result.messages.length);
console.log("final:", result.messages.at(-1)?.text);
