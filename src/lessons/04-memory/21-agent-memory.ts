import { HumanMessage } from "@langchain/core/messages";
import { MemorySaver } from "@langchain/langgraph";
import { createAgent } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";

/**
 * Lesson 21: Memory ด้วย MemorySaver
 *
 * ปกติ agent ไม่จำอะไรระหว่างการ invoke
 * เมื่อใส่ checkpointer + thread_id agent จะโหลด history ของ thread นั้นกลับมา
 *
 * MemorySaver = เก็บใน RAM
 * - จำได้ระหว่าง invoke ในโปรเซสเดียวกัน
 * - ปิดโปรเซสแล้วหาย (บท 23-24 จะใช้ Postgres)
 */

const agent = createAgent({
  model: llm,
  tools: [calculateTool],
  systemPrompt: "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ",
  checkpointer: new MemorySaver(),
});

// thread_id = กุญแจของบทสนทนา ใช้ค่าเดิมเพื่อคุยต่อ
const config = { configurable: { thread_id: "memory-demo-1" } };

const first = await agent.invoke(
  { messages: [new HumanMessage("ฉันชื่อนนท์ จำชื่อนี้ไว้นะ")] },
  config,
);
console.log("AI:", first.messages.at(-1)?.text);

// ไม่ได้ส่ง history มาเอง — checkpointer โหลดให้
const second = await agent.invoke(
  { messages: [new HumanMessage("ฉันชื่ออะไร")] },
  config,
);
console.log("AI:", second.messages.at(-1)?.text);

console.log("\nmessages ใน thread นี้:", second.messages.length);
