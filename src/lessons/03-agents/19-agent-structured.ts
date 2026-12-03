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

const answerSchema = z.object({
  expression: z.string().describe("นิพจน์ที่คำนวณ"),
  result: z.number().describe("ผลลัพธ์"),
  explanation: z.string().describe("คำอธิบายสั้น ๆ"),
});

const agent = createAgent({
  model: llm,
  tools: [calculateTool],
  systemPrompt:
    "คุณเป็นผู้ช่วยภาษาไทย ใช้ tool calculate เมื่อต้องคำนวณ แล้วสรุปผลเป็นภาษาไทย",
  responseFormat: answerSchema,
});

const result = await agent.invoke({
  messages: [new HumanMessage("ช่วยคำนวณ 123 * 45 แล้วอธิบายให้ฟังหน่อย")],
});

console.log("structuredResponse:", result.structuredResponse);
console.log("final message:", result.messages.at(-1)?.text);
