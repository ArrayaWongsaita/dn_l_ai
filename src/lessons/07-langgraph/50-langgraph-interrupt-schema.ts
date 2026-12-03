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
 * Lesson 50: interrupt + responseSchema
 *
 * responseSchema ช่วย validate ค่าที่ส่งกลับมา resume
 * ถ้าค่าผิดรูปจะได้ error แทนที่จะพังเงียบ ๆ
 *
 * ต้องใช้ @langchain/langgraph >= 1.4.16
 */

const Decision = z.object({
  approved: z.boolean(),
  note: z.string().default(""),
});

const State = new StateSchema({
  approved: z.boolean().default(false),
  note: z.string().default(""),
});

const graph = new StateGraph(State)
  .addNode("approval", () => {
    const decision = interrupt(
      { question: "อนุมัติหรือไม่?", details: "คำขอลบข้อมูล" },
      { responseSchema: Decision },
    );

    return { approved: decision.approved, note: decision.note };
  })
  .addEdge(START, "approval")
  .addEdge("approval", END)
  .compile({ checkpointer: new MemorySaver() });

const config = { configurable: { thread_id: "interrupt-schema-1" } };

const paused = await graph.invoke({}, config);
const interrupts = (paused as { __interrupt__?: unknown }).__interrupt__;

console.log("interrupt:");
console.dir(interrupts, { depth: null });

// ส่งเฉพาะ approved — note จะถูกเติม default ""
const resumed = await graph.invoke(
  new Command({ resume: { approved: true } }),
  config,
);

console.log("\nresumed:", resumed);
