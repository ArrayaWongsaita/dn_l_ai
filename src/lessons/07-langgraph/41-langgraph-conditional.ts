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

const graph = new StateGraph(State)
  .addNode("big", () => ({ label: "มากกว่า 10" }))
  .addNode("small", () => ({ label: "ไม่เกิน 10" }))
  .addConditionalEdges(
    START,
    (state) => (state.value > 10 ? "big" : "small"),
    { big: "big", small: "small" },
  )
  .addEdge("big", END)
  .addEdge("small", END)
  .compile();

console.log(await graph.invoke({ value: 5, label: "" }));
console.log(await graph.invoke({ value: 20, label: "" }));
