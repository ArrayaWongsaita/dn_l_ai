import { HumanMessage } from "@langchain/core/messages";
import { MemorySaver } from "@langchain/langgraph";
import { createAgent, summarizationMiddleware } from "langchain";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 26: summarizationMiddleware
 *
 * เมื่อ history ยาวเกิน budget การตัดทิ้งเฉย ๆ จะทำให้ลืมเรื่องสำคัญ
 * summarizationMiddleware จะสรุปข้อความเก่าแล้วเก็บ summary ไว้แทน
 *
 * trigger = เมื่อไรจะสรุป (tokens / messages)
 * keep    = เก็บข้อความล่าสุดกี่ข้อความ
 */

const summaryMiddleware = summarizationMiddleware({
  model: llm,
  trigger: { tokens: 300 },
  keep: { messages: 4 },
});

const agent = createAgent({
  model: llm,
  tools: [],
  systemPrompt: "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ",
  checkpointer: new MemorySaver(),
  middleware: [summaryMiddleware],
});

const config = { configurable: { thread_id: "summary-demo-1" } };

// จำลองประวัติยาว ๆ โดยไม่ต้องเรียก API หลายรอบ
const history = Array.from({ length: 10 }, (_, i) => [
  new HumanMessage(
    `ข้อความเก่าครั้งที่ ${i + 1}: ${"ฉันคุยเรื่องงานและวางแผนทริป ".repeat(12)}`,
  ),
  { role: "assistant" as const, content: `รับทราบครั้งที่ ${i + 1}` },
]).flat();

const result = await agent.invoke(
  {
    messages: [
      ...history,
      new HumanMessage("สรุปสั้น ๆ ว่าฉันคุยเรื่องอะไรไปบ้าง"),
    ],
  },
  config,
);

console.log("AI:", result.messages.at(-1)?.text);
console.log("\nmessages หลัง summarize:", result.messages.length);

for (const message of result.messages.slice(0, 3)) {
  console.log(`- ${message.type}: ${String(message.text).slice(0, 80)}...`);
}
