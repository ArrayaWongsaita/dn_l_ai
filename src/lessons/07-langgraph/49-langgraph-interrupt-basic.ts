import {
  Command,
  END,
  MemorySaver,
  START,
  StateGraph,
  StateSchema,
  interrupt,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 49: interrupt() พื้นฐาน
 *
 * interrupt() หยุด graph ตรงจุดนั้น แล้วคืนค่าให้ caller
 * เมื่อพร้อม continue ให้ invoke ด้วย new Command({ resume })
 *
 * ต้องมี checkpointer + thread_id เพื่อจำจุดที่หยุด
 */

const State = new StateSchema({
  approved: z.boolean().default(false),
});

const graph = new StateGraph(State)
  .addNode("approval", (state) => {
    const answer = interrupt({
      question: "อนุมัติให้ดำเนินการต่อไหม?",
      current: state.approved,
    });

    return { approved: Boolean(answer) };
  })
  .addEdge(START, "approval")
  .addEdge("approval", END)
  .compile({ checkpointer: new MemorySaver() });

const config = { configurable: { thread_id: "interrupt-demo-1" } };

// ---------- รอบที่ 1: หยุดรอ ----------
const paused = await graph.invoke({ approved: false }, config);
const interrupts = (paused as { __interrupt__?: unknown }).__interrupt__;

console.log("interrupt:");
console.dir(interrupts, { depth: null });

// ---------- รอบที่ 2: resume ด้วย true ----------
const resumed = await graph.invoke(
  new Command({ resume: true }),
  config,
);

console.log("\nresumed:", resumed);
