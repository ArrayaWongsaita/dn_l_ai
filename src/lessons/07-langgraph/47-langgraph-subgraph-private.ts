import {
  END,
  MemorySaver,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 47: Subgraph (private state + persistence modes)
 *
 * ตอนที่ 1: parent กับ subgraph มี state คนละชุด
 * → เรียก subgraph.invoke() ใน node แล้ว map input/output เอง
 *
 * ตอนที่ 2: subgraph persistence
 * - checkpointer: false → stateless (เริ่มใหม่ทุกครั้ง)
 * - checkpointer: true  → per-thread (จำ state ข้าม invocation)
 * - ไม่ระบุ (default)   → per-invocation (จำเฉพาะภายใน invocation นั้น)
 */

// ---------- ข้อ 1: private state ----------
// subgraph ใช้ state { bar } (แปลงเป็นตัวพิมพ์ใหญ่), parent ใช้ state { foo, result }
// ให้ node "callSub" ของ parent เรียก subgraph แล้ว map foo → bar และ bar → result
// invoke ด้วย foo "hello private state" แล้วพิมพ์ผล
// แนวทาง: state คนละชุด จึงต้อง await subgraph.invoke(...) ภายใน node แล้ว map input/output เอง
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: persistence modes ของ subgraph ----------
// subgraph นับ count (private) แล้วส่ง result กลับ — parent มีแค่ result และ compile ด้วย MemorySaver
// compile subgraph 2 แบบ: stateless และ per-thread แล้วใส่เป็น node "child" ของ parent แยกกัน
// invoke แต่ละ parent 2 ครั้งใน thread เดียวกัน แล้วเทียบผลครั้งที่สอง
//   stateless  → result กลับไปเป็น 1 ทุกครั้ง
//   per-thread → result สะสมเป็น 2
// แนวทาง: subgraph.compile({ checkpointer: false }) กับ compile({ checkpointer: true })
// 👉 เขียนโค้ดตรงนี้
