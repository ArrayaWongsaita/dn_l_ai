import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import type { LangGraphRunnableConfig } from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 54: Streaming — custom / debug
 *
 * custom = ส่งข้อมูลที่เรากำหนดเองจากใน node ผ่าน config.writer()
 * debug  = ข้อมูลละเอียดทุกอย่างของ graph (ใช้ตอน debug)
 *
 * streamMode รับ array ได้ เช่น ["updates", "custom"]
 */

const State = new StateSchema({
  steps: z.array(z.string()).default(() => []),
});

// ---------- ข้อ 1: ส่ง progress เองจากใน node ----------
// graph: START → "step1" → "step2" → END แต่ละ node ส่ง { progress, percent } (33 / 66)
// แล้วคืน steps: [ชื่อตัวเอง]
// แนวทาง: พารามิเตอร์ที่ 2 ของ node คือ config: LangGraphRunnableConfig — ใช้ config.writer?.(...)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: stream custom ----------
// stream ด้วย {} แล้วพิมพ์ทุก chunk (ควรเห็นแค่ progress ที่ writer ส่ง)
// แนวทาง: streamMode: "custom"
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: หลาย mode พร้อมกัน ----------
// stream ด้วย ["updates", "custom"] แล้วพิมพ์ทั้ง mode และ chunk
// แนวทาง: เมื่อ streamMode เป็น array แต่ละ chunk เป็น [mode, chunk]
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 4: debug ----------
// stream ด้วย streamMode "debug" แล้วนับจำนวน event ทั้งหมด
// แนวทาง: debug ให้ข้อมูลละเอียดทุกอย่างของ graph — แค่นับก็พอ
// 👉 เขียนโค้ดตรงนี้
