import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 52: Streaming — values / updates
 *
 * - "updates" → เฉพาะ state ที่ node คืน หลังแต่ละ step
 * - "values"  → state เต็มหลังแต่ละ step
 *
 * ใช้แสดง progress ของ workflow ที่มีหลายขั้นตอน
 */

const State = new StateSchema({
  count: z.number().default(0),
  label: z.string().default(""),
});

const graph = new StateGraph(State)
  .addNode("increment", (state) => ({ count: state.count + 1 }))
  .addNode("describe", (state) => ({ label: `นับได้ ${state.count}` }))
  .addEdge(START, "increment")
  .addEdge("increment", "describe")
  .addEdge("describe", END)
  .compile();

// ---------- ข้อ 1: stream แบบ updates ----------
// stream graph ด้วย { count: 0, label: "" } แล้วพิมพ์ทุก chunk
// แนวทาง: for await (const chunk of await graph.stream(input, { streamMode: "updates" })) — ได้เฉพาะ key ที่ node คืน
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: stream แบบ values ----------
// ทำซ้ำด้วย streamMode "values" แล้วเทียบกับข้อ 1
// แนวทาง: values ได้ state เต็มหลังแต่ละ step (รวม state เริ่มต้นด้วย)
// 👉 เขียนโค้ดตรงนี้
