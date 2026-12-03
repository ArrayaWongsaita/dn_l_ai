import {
  END,
  ReducedValue,
  Send,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 43: Send — fan-out / map-reduce
 *
 * ปกติ edge ส่ง state เดียวกันให้ทุก node
 * Send ใช้เมื่อต้องเรียก node เดียวกัน "หลายครั้ง" ตามจำนวน item
 *
 * START → Send("worker", { topic }) หลายตัวพร้อมกัน
 * worker → คืนผลเข้ากับ reducer
 */

const State = new StateSchema({
  topics: z.array(z.string()),
  topic: z.string().optional(),
  results: new ReducedValue(z.array(z.string()).default(() => []), {
    reducer: (left, right) => left.concat(right),
  }),
});

const graph = new StateGraph(State)
  .addNode("worker", (state) => ({
    results: [`ประมวลผล ${state.topic}`],
  }))
  .addConditionalEdges(START, (state) =>
    state.topics.map((topic) => new Send("worker", { topic })),
  )
  .addEdge("worker", END)
  .compile();

const result = await graph.invoke({
  topics: ["แมว", "สุนัข", "นก"],
});

console.log("results:", result.results);
