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

// ---------- ข้อ 1: สอง thread ไม่ปนกัน ----------
// thread "user-a" บอกว่า "ฉันชื่ออลิส", thread "user-b" บอกว่า "ฉันชื่อบ๊อบ"
// แล้วถาม "ฉันชื่ออะไร" ในแต่ละ thread — ต้องได้ชื่อคนละคน
// แนวทาง: config คนละ thread_id กับ agent ตัวเดียวกัน
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ตรวจ state ของ thread A ----------
// พิมพ์ว่า thread A มีกี่ messages
// แนวทาง: agent.graph.getState(config) — messages อยู่ใน state.values.messages (cast เป็น BaseMessage[])
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: ดู checkpoint history ----------
// พิมพ์ step และ next ของทุก checkpoint ใน thread A
// แนวทาง: for await ... of agent.graph.getStateHistory(config) — ได้จากใหม่ไปเก่า
// 👉 เขียนโค้ดตรงนี้
