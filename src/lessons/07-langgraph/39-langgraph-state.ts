import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 39: State — partial update
 *
 * Node ไม่ต้องคืน state ทั้งก้อน แค่คืน key ที่เปลี่ยน
 * LangGraph จะ merge ให้ (ค่าเริ่มต้น = last-write-wins)
 *
 * default() ของ zod ใช้เป็นค่าเริ่มต้นของ channel
 */

const State = new StateSchema({
  count: z.number().default(0),
  note: z.string().default(""),
});

const graph = new StateGraph(State)
  .addNode("increment", (state) => ({
    count: state.count + 1,
  }))
  .addNode("addNote", (state) => ({
    note: `นับได้ ${state.count} ครั้ง`,
  }))
  .addEdge(START, "increment")
  .addEdge("increment", "addNote")
  .addEdge("addNote", END)
  .compile();

// ไม่ส่ง count มา → ใช้ default 0
const first = await graph.invoke({ note: "" });
console.log("first:", first);

// ส่ง count มา → เริ่มจากค่าที่ให้
const second = await graph.invoke({ count: 10, note: "" });
console.log("second:", second);
