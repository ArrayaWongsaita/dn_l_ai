import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 42: Loop + recursionLimit
 *
 * Graph สามารถวนกลับไป node เดิมได้ (cycle)
 * ต้องมีเงื่อนไขออก ไม่งั้นจะวนไม่จบ
 *
 * recursionLimit = จำนวน super-step สูงสุดต่อ 1 invocation
 * (ค่า default 25) — เกินแล้วจะได้ GraphRecursionError
 */

const State = new StateSchema({
  count: z.number().default(0),
});

// ---------- ข้อ 1: วน node เดิม ----------
// node "tick" เพิ่ม count ทีละ 1 และวนกลับมาที่ตัวเองจน count ถึง 5 แล้วไป END
// invoke ด้วย count 0 และตั้ง recursionLimit: 20 แล้วพิมพ์ผล
// แนวทาง: conditional edge จาก "tick" คืน "tick" หรือ END
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2 (ลองเอง): ชน recursionLimit ----------
// ลองตั้ง recursionLimit ต่ำกว่าจำนวนรอบที่ต้องวน แล้วจับ error ที่ได้มาพิมพ์ชื่อ
// แนวทาง: error ที่ได้คือ GraphRecursionError
// 👉 เขียนโค้ดตรงนี้
