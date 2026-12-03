import {
  END,
  MemorySaver,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 48: Time travel — replay + fork
 *
 * เมื่อมี checkpointer เราสามารถ:
 * - getState()          ดู snapshot ล่าสุด
 * - getStateHistory()   ดู checkpoint ย้อนหลัง
 * - updateState()       แก้ state แล้วไปต่อจากจุดนั้น
 * - invoke(null, config) replay จาก checkpoint เก่า
 *
 * ใช้ debug / ทดลองเส้นทางอื่นได้
 */

const State = new StateSchema({
  count: z.number().default(0),
});

const graph = new StateGraph(State)
  .addNode("tick", (state) => ({ count: state.count + 1 }))
  .addEdge(START, "tick")
  .addEdge("tick", END)
  .compile({ checkpointer: new MemorySaver() });

const config = { configurable: { thread_id: "time-travel-1" } };

await graph.invoke({ count: 0 }, config);
await graph.invoke({}, config);

console.log("before:", (await graph.getState(config)).values);

// ---------- ข้อ 1: หา checkpoint เก่า ----------
// หา snapshot "ก่อนรัน tick รอบที่ 2" = count เป็น 1 และ node ถัดไปคือ tick (ไม่เจอให้ throw)
// แนวทาง: getStateHistory() เรียงจากใหม่ → เก่า ดู snapshot.values และ snapshot.next
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: replay ----------
// รันต่อจาก checkpoint นั้นด้วย state เดิม แล้วพิมพ์ผล (count: 2 เหมือนรอบแรก)
// แนวทาง: graph.invoke(null, target.config)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: fork ----------
// แก้ count ที่ checkpoint นั้นเป็น 100 แล้วรันต่อเป็นอีกกิ่ง (ต้องได้ 101) แล้วพิมพ์ checkpoint ทั้งหมด
// แนวทาง: graph.updateState(target.config, {...}) คืน config ของกิ่งใหม่
// 👉 เขียนโค้ดตรงนี้
