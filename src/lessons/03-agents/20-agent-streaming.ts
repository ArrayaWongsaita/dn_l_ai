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

// ---------- ข้อ 1: stream messages ----------
// stream คำถาม "ช่วยเล่าเรื่องตลกสั้น ๆ แล้วบอกว่า 12 * 12 เป็นเท่าไร"
// พิมพ์เฉพาะ token จาก node ของโมเดล (ไม่รวม tool result) ต่อกันแบบไม่ขึ้นบรรทัดใหม่
// แนวทาง: streamMode: "messages" ได้ [chunk, metadata] — node ของโมเดลชื่อ "model_request" (metadata.langgraph_node)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: stream updates ----------
// stream คำถาม "2 + 2 เท่ากับเท่าไร" แล้วพิมพ์ชื่อ node ของแต่ละ update
// แนวทาง: streamMode: "updates" ได้ object ที่ key คือชื่อ node
// 👉 เขียนโค้ดตรงนี้
