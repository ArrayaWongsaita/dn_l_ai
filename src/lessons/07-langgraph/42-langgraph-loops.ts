import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 42: Loop + recursionLimit
 *
 * Graph สามารถวนกลับไป node เดิมได้ (cycle)
 * ต้องมีเงื่อนไขออก ไม่งั้นจะวนไม่จบ
 *
 * recursionLimit = จำนวน super-step สูงสุดต่อ 1 invocation
 * (ค่า default 25) — เกินแล้วจะได้ GraphRecursionError
 */

const State = new StateSchema({
  count: z.number().default(0),
});

const graph = new StateGraph(State)
  .addNode("tick", (state) => ({ count: state.count + 1 }))
  .addEdge(START, "tick")
  .addConditionalEdges("tick", (state) =>
    state.count < 5 ? "tick" : END,
  )
  .compile();

const result = await graph.invoke({ count: 0 }, { recursionLimit: 20 });

console.log("result:", result);

// ถ้าไม่มีเงื่อนไขออก: graph.invoke(..., { recursionLimit: 5 })
// จะ throw GraphRecursionError
