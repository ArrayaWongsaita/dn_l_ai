import { END, MemorySaver, START, StateGraph, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 45: Graph persistence
 *
 * compile({ checkpointer }) + thread_id = graph จำ state ได้
 * ต่างจาก agent ตรงที่เราคุม graph เองทั้งหมด
 *
 * getState()        → snapshot ล่าสุด
 * getStateHistory() → checkpoint ทั้งหมด
 */

const State = new StateSchema({
  count: z.number().default(0),
});

// ---------- ข้อ 1: graph ที่จำ state ได้ ----------
// graph: START → "tick" (count + 1) → END โดย compile พร้อม checkpointer ใน RAM
// แนวทาง: .compile({ checkpointer: new MemorySaver() })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: invoke ต่อใน thread เดิม ----------
// invoke ครั้งแรกด้วย count 0 ครั้งที่สองส่ง {} (ใช้ state ที่บันทึกไว้) แล้วพิมพ์ state ล่าสุด (count: 2)
// แนวทาง: config { configurable: { thread_id } } + graph.getState(config)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: ดู history ----------
// พิมพ์ step และ values ของทุก checkpoint
// แนวทาง: for await ... of graph.getStateHistory(config)
// 👉 เขียนโค้ดตรงนี้
