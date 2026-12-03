import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 41: Conditional edges
 *
 * หลัง node หนึ่ง ๆ เราอาจต้องเลือกเส้นทางตาม state
 * addConditionalEdges(source, router, pathMap)
 * - source อาจเป็น START ได้ (เลือกเส้นทางตั้งแต่ต้น)
 * - router(state) คืนชื่อ path
 * - pathMap แปลง path → ชื่อ node จริง
 */

const State = new StateSchema({
  value: z.number(),
  label: z.string().default(""),
});

// ---------- ข้อ 1: เลือกเส้นทางตั้งแต่ START ----------
// node "big" ตั้ง label "มากกว่า 10", node "small" ตั้ง label "ไม่เกิน 10"
// ให้ graph เลือกไป big เมื่อ value > 10 ไม่งั้นไป small แล้วทั้งสองไป END
// ทดสอบด้วย value 5 และ 20
// แนวทาง: addConditionalEdges(source, router, pathMap) — source เป็น START ได้
// 👉 เขียนโค้ดตรงนี้
