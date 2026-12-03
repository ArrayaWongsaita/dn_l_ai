import {
  Command,
  END,
  MemorySaver,
  START,
  StateGraph,
  StateSchema,
  interrupt,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 49: interrupt() พื้นฐาน
 *
 * interrupt() หยุด graph ตรงจุดนั้น แล้วคืนค่าให้ caller
 * เมื่อพร้อม continue ให้ invoke ด้วย new Command({ resume })
 *
 * ต้องมี checkpointer + thread_id เพื่อจำจุดที่หยุด
 */

const State = new StateSchema({
  approved: z.boolean().default(false),
});

// ---------- ข้อ 1: node ที่หยุดรออนุมัติ ----------
// node "approval" หยุดถาม "อนุมัติให้ดำเนินการต่อไหม?" แล้วนำคำตอบที่ได้ตอน resume มาตั้ง approved
// graph: START → approval → END และ compile พร้อม checkpointer
// แนวทาง: const answer = interrupt({...}) — ค่าที่ interrupt คืนคือค่าที่ส่งมาตอน resume
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: รอบที่ 1 — หยุดรอ ----------
// invoke ด้วย thread_id แล้วพิมพ์ __interrupt__ ที่ได้
// แนวทาง: type ของผลไม่มี __interrupt__ ต้อง cast เป็น { __interrupt__?: unknown }
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: รอบที่ 2 — resume ด้วย true ----------
// resume ใน thread เดิม แล้วพิมพ์ state สุดท้าย (approved: true)
// แนวทาง: graph.invoke(new Command({ resume: ... }), config)
// 👉 เขียนโค้ดตรงนี้
