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

const graph = new StateGraph(State)
  .addNode("tick", (state) => ({ count: state.count + 1 }))
  .addEdge(START, "tick")
  .addEdge("tick", END)
  .compile({ checkpointer: new MemorySaver() });

const config = { configurable: { thread_id: "graph-memory-1" } };

await graph.invoke({ count: 0 }, config);
await graph.invoke({}, config); // ใช้ state ที่บันทึกไว้

const state = await graph.getState(config);
console.log("state:", state.values);

console.log("\nhistory:");
for await (const snapshot of graph.getStateHistory(config)) {
  console.log("- step:", snapshot.metadata?.step, "|", snapshot.values);
}
