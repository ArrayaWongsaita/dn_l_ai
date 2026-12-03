import { HumanMessage } from "@langchain/core/messages";
import { createAgent } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";

/**
 * Lesson 20: Streaming จาก agent
 *
 * Lesson 15 ใช้ llm.stream() กับ model ตรง ๆ
 * lesson นี้ stream ทั้ง agent loop — เห็นทั้ง tool call และคำตอบ
 *
 * streamMode: "messages" → ได้ [messageChunk, metadata]
 * streamMode: "updates"  → ได้ state หลังแต่ละ step
 */

const agent = createAgent({
  model: llm,
  tools: [calculateTool],
  systemPrompt:
    "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ และใช้ tool calculate เมื่อต้องคำนวณ",
});

console.log("--- stream messages ---");

const stream = await agent.stream(
  {
    messages: [new HumanMessage("ช่วยเล่าเรื่องตลกสั้น ๆ แล้วบอกว่า 12 * 12 เป็นเท่าไร")],
  },
  { streamMode: "messages" },
);

for await (const [chunk, metadata] of stream) {
  // chunk ที่เป็น tool call ไม่มี text → ถูกข้ามตรงนี้ด้วย
  if (!chunk.text) continue;

  // แสดงเฉพาะ token จาก node ของโมเดล (ไม่รวม tool result จาก node "tools")
  // createAgent ใน langchain 1.x ตั้งชื่อ node ของโมเดลว่า "model_request"
  if (metadata.langgraph_node === "model_request") {
    process.stdout.write(chunk.text);
  }
}

console.log("\n\n--- stream updates ---");

const updates = await agent.stream(
  {
    messages: [new HumanMessage("2 + 2 เท่ากับเท่าไร")],
  },
  { streamMode: "updates" },
);

for await (const update of updates) {
  console.log("update:", Object.keys(update));
}
