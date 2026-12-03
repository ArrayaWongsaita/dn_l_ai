import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import type { LangGraphRunnableConfig } from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 54: Streaming — custom / debug
 *
 * custom = ส่งข้อมูลที่เรากำหนดเองจากใน node ผ่าน config.writer()
 * debug  = ข้อมูลละเอียดทุกอย่างของ graph (ใช้ตอน debug)
 *
 * streamMode รับ array ได้ เช่น ["updates", "custom"]
 */

const State = new StateSchema({
  steps: z.array(z.string()).default(() => []),
});

const graph = new StateGraph(State)
  .addNode("step1", (_state, config: LangGraphRunnableConfig) => {
    config.writer?.({
      progress: "เริ่ม step1",
      percent: 33,
    });

    return { steps: ["step1"] };
  })
  .addNode("step2", (_state, config: LangGraphRunnableConfig) => {
    config.writer?.({
      progress: "เริ่ม step2",
      percent: 66,
    });

    return { steps: ["step2"] };
  })
  .addEdge(START, "step1")
  .addEdge("step1", "step2")
  .addEdge("step2", END)
  .compile();

console.log("--- custom ---");
for await (const chunk of await graph.stream(
  {},
  { streamMode: "custom" },
)) {
  console.log(chunk);
}

console.log("\n--- updates + custom ---");
for await (const [mode, chunk] of await graph.stream(
  {},
  { streamMode: ["updates", "custom"] },
)) {
  console.log(mode, chunk);
}

console.log("\n--- debug (นับ event) ---");
let events = 0;
for await (const _chunk of await graph.stream({}, { streamMode: "debug" })) {
  events += 1;
}
console.log("debug events:", events);

// โหมด "tools" มีไว้ดู lifecycle ของ tool (on_tool_start/end/error)
// ใช้เมื่อ graph มีการเรียก tool
