import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 38: LangGraph พื้นฐาน
 *
 * Graph = state + nodes + edges
 * - State: ข้อมูลที่แชร์กันทั้ง graph
 * - Node: ฟังก์ชันที่อ่าน state แล้วคืน partial update
 * - Edge: กำหนดว่า node ถัดไปคืออะไร
 */

const State = new StateSchema({
  input: z.string(),
  output: z.string(),
});

const graph = new StateGraph(State)
  .addNode("upper", (state) => ({
    output: state.input.toUpperCase(),
  }))
  .addEdge(START, "upper")
  .addEdge("upper", END)
  .compile();

const result = await graph.invoke({ input: "hello langgraph" });

console.log(result);

// graph ที่ compile แล้วเป็น Runnable → ใช้ invoke/stream/batch ได้
