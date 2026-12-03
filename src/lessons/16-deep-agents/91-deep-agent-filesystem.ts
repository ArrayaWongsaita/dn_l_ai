import { AIMessage, HumanMessage } from "@langchain/core/messages";
import type { BaseMessage } from "@langchain/core/messages";
import { createDeepAgent } from "deepagents";
import { todoListMiddleware } from "langchain";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 91: Deep Agents — filesystem + planning
 *
 * Deep Agents มี built-in tools:
 * - write_file / read_file / ls / glob / grep
 * - task (subagent)
 *
 * และเพิ่ม todoListMiddleware เพื่อให้ agent วางแผนงานได้
 *
 * ไฟล์อยู่บน virtual filesystem (StateBackend) ไม่ได้เขียนลงดิสก์จริง
 */

const agent = await createDeepAgent({
  model: llm,
  tools: [],
  systemPrompt: [
    "คุณเป็นผู้ช่วยภาษาไทย",
    "ใช้ write_file เมื่อถูกขอให้จดบันทึก",
    "ใช้ read_file เมื่อถูกขอให้อ่านไฟล์",
    "ตอบสั้น ๆ",
  ].join("\n"),
  middleware: [todoListMiddleware()],
});

const result = await agent.invoke({
  messages: [
    new HumanMessage(
      "ช่วยเขียนไฟล์ /notes.md ว่า 'ซื้อนมและไข่' แล้วอ่านกลับมาให้ดูหน่อย",
    ),
  ],
});

console.log("tool calls:");
// มอง messages เป็น BaseMessage[] เพื่อให้ AIMessage.isInstance() narrow type ได้ถูก
const messages: BaseMessage[] = result.messages;

for (const message of messages) {
  if (!AIMessage.isInstance(message)) continue;

  for (const call of message.tool_calls ?? []) {
    console.log("-", call.name, JSON.stringify(call.args));
  }
}

console.log("\nmessages:", result.messages.length);
console.log("final:", result.messages.at(-1)?.text);
