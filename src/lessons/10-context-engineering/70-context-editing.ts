import { HumanMessage } from "@langchain/core/messages";
import {
  ClearToolUsesEdit,
  contextEditingMiddleware,
  createAgent,
  tool,
} from "langchain";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 70: Context editing — ตัด tool result เก่า
 *
 * tool result ยาว ๆ กิน context มาก
 * contextEditingMiddleware จะแทนที่ tool result เก่าด้วย placeholder
 * เมื่อ token เกิน trigger ที่กำหนด
 */

const longSearchTool = tool(
  async ({ query }) => {
    const text = `ผลการค้นหา "${query}": ${"ข้อมูลยาว ๆ ที่ไม่จำเป็นต้องเก็บทั้งหมด ".repeat(40)}`;
    return text;
  },
  {
    name: "long_search",
    description: "ค้นหาข้อมูลยาว ๆ",
    schema: z.object({ query: z.string() }),
  },
);

const editingMiddleware = contextEditingMiddleware({
  edits: [
    new ClearToolUsesEdit({
      trigger: { tokens: 100 },
      keep: { messages: 1 },
      placeholder: "[cleared]",
    }),
  ],
});

const agent = createAgent({
  model: llm,
  tools: [longSearchTool],
  systemPrompt: "ใช้ long_search เมื่อถูกขอให้ค้นหา",
  middleware: [editingMiddleware],
});

const result = await agent.invoke({
  messages: [
    new HumanMessage("ช่วยค้นหาเรื่อง context engineering ให้หน่อย"),
    new HumanMessage("แล้วสรุปสั้น ๆ ว่าควรทำอย่างไร"),
  ],
});

const toolMessages = result.messages.filter(
  (message) => message.type === "tool",
);

console.log("tool messages:", toolMessages.length);
for (const message of toolMessages) {
  const text = String(message.text);
  const preview = text.includes("[cleared]")
    ? "[cleared]"
    : `${text.slice(0, 80)}... (${text.length} chars)`;

  console.log("-", preview);
}

console.log("\nAI:", result.messages.at(-1)?.text);
