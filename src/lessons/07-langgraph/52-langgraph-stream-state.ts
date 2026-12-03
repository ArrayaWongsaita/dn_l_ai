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

console.log("--- updates ---");
for await (const chunk of await graph.stream(
  { count: 0, label: "" },
  { streamMode: "updates" },
)) {
  console.log(chunk);
}

console.log("\n--- values ---");
for await (const chunk of await graph.stream(
  { count: 0, label: "" },
  { streamMode: "values" },
)) {
  console.log(chunk);
}
