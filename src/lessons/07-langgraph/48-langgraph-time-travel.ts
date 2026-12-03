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

// ---------- หา checkpoint เก่า ----------
// getStateHistory() เรียงจากใหม่ → เก่า
// เลือกจุด "ก่อนรัน tick รอบที่ 2" = count เป็น 1 และ node ถัดไปคือ tick
let target;
for await (const snapshot of graph.getStateHistory(config)) {
  if (snapshot.values.count === 1 && snapshot.next.includes("tick")) {
    target = snapshot;
    break;
  }
}

if (!target) throw new Error("ไม่พบ checkpoint ที่ต้องการ");

// ---------- replay: รันต่อจาก checkpoint เก่าด้วย state เดิม ----------
const replay = await graph.invoke(null, target.config);
console.log("replay:", replay); // count: 2 เหมือนรอบแรก

// ---------- fork: แก้ state ที่ checkpoint เก่า แล้วรันต่อเป็นอีกสาย ----------
// updateState() สร้าง checkpoint ใหม่แตกกิ่งจากจุดนั้น แล้วคืน config ของกิ่งใหม่
const branch = await graph.updateState(target.config, { count: 100 });
const fork = await graph.invoke(null, branch);
console.log("fork:", fork); // count: 101

console.log("\ncheckpoints:");
for await (const snapshot of graph.getStateHistory(config)) {
  console.log("- step:", snapshot.metadata?.step, "|", snapshot.values);
}
