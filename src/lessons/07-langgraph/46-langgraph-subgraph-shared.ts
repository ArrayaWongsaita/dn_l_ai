import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 46: Subgraph (shared state)
 *
 * Subgraph = graph ที่เอาไปใช้เป็น node ของ graph ใหญ่
 * ถ้า state schema ใช้ key ร่วมกัน สามารถ addNode(subgraph) ตรง ๆ ได้
 */

const State = new StateSchema({
  foo: z.string(),
});

// ---------- ข้อ 1: subgraph ----------
// สร้าง subgraph: START → "sub" (ต่อ " → sub" ท้าย foo) → END แล้ว compile
// แนวทาง: subgraph ก็คือ StateGraph ธรรมดาที่ใช้ State เดียวกับ parent
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ใช้ subgraph เป็น node ----------
// parent: START → "start" (ต่อ " → start") → "child" (subgraph ข้อ 1) → END
// invoke ด้วย foo "hello" ต้องได้ "hello → start → sub"
// แนวทาง: state ใช้ key ร่วมกัน จึง addNode("child", subgraph) ตรง ๆ ได้
// 👉 เขียนโค้ดตรงนี้
