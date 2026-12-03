import { HumanMessage } from "@langchain/core/messages";
import type { BaseMessage } from "@langchain/core/messages";
import { MemorySaver } from "@langchain/langgraph";
import { createAgent } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";

/**
 * Lesson 22: หลาย thread + ตรวจ state
 *
 * thread_id ที่ต่างกัน = บทสนทนาคนละชุด ไม่ปนกัน
 * agent.graph.getState()        → snapshot ล่าสุดของ thread
 * agent.graph.getStateHistory() → checkpoint ทั้งหมด (ใหม่ → เก่า)
 */

const agent = createAgent({
  model: llm,
  tools: [calculateTool],
  systemPrompt: "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ",
  checkpointer: new MemorySaver(),
});

const configA = { configurable: { thread_id: "user-a" } };
const configB = { configurable: { thread_id: "user-b" } };

await agent.invoke(
  { messages: [new HumanMessage("ฉันชื่ออลิส")] },
  configA,
);
await agent.invoke(
  { messages: [new HumanMessage("ฉันชื่อบ๊อบ")] },
  configB,
);

// ถามกลับคนละ thread → ต้องได้ชื่อคนละคน
const askA = await agent.invoke(
  { messages: [new HumanMessage("ฉันชื่ออะไร")] },
  configA,
);
const askB = await agent.invoke(
  { messages: [new HumanMessage("ฉันชื่ออะไร")] },
  configB,
);

console.log("thread A:", askA.messages.at(-1)?.text);
console.log("thread B:", askB.messages.at(-1)?.text);

// ---------- ตรวจ state ของ thread A ----------
const state = await agent.graph.getState(configA);
const messages = state.values.messages as BaseMessage[];
console.log("\nthread A มี", messages.length, "messages");

// ---------- ดู checkpoint history ----------
console.log("checkpoints ของ thread A:");
for await (const snapshot of agent.graph.getStateHistory(configA)) {
  console.log("- step:", snapshot.metadata?.step, "| next:", snapshot.next);
}
