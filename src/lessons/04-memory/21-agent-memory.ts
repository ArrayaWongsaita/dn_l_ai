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

// ---------- ข้อ 1: agent ที่มี memory ----------
// สร้าง agent (llm + calculateTool) ที่ใส่ checkpointer เก็บใน RAM
// แนวทาง: option checkpointer ของ createAgent + new MemorySaver()
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: คุยต่อใน thread เดิม ----------
// invoke 2 ครั้งด้วย thread_id เดียวกัน: "ฉันชื่อนนท์ จำชื่อนี้ไว้นะ" แล้ว "ฉันชื่ออะไร"
// ครั้งที่ 2 ห้ามส่ง history เอง — agent ต้องตอบชื่อถูก แล้วพิมพ์จำนวน messages ใน thread
// แนวทาง: ส่ง config { configurable: { thread_id } } เป็น argument ที่ 2 ของ invoke
// 👉 เขียนโค้ดตรงนี้
