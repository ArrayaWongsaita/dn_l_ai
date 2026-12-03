import {
  END,
  MemorySaver,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 58: Fault tolerance — retryPolicy
 *
 * Node ที่ล้มเหลวชั่วคราวสามารถ retry ได้โดยไม่ต้องเขียน try/catch เอง
 * กำหนด retryPolicy ตอน addNode
 *
 * ฟิลด์สำคัญ:
 * - maxAttempts   จำนวนครั้งสูงสุด (รวมครั้งแรก)
 * - initialInterval / backoffFactor / maxInterval
 * - retryOn       เงื่อนไขว่าจะ retry error ไหน
 */

let attempts = 0;

const State = new StateSchema({
  value: z.number().default(0),
});

const builder = new StateGraph(State)
  .addNode(
    "flaky",
    () => {
      attempts += 1;

      if (attempts < 3) {
        throw new Error(`temporary failure #${attempts}`);
      }

      return { value: 42 };
    },
    {
      retryPolicy: {
        maxAttempts: 3,
        initialInterval: 20,
        backoffFactor: 2,
        jitter: false,
      },
    },
  )
  .addEdge(START, "flaky")
  .addEdge("flaky", END);

const graph = builder.compile();

const result = await graph.invoke({});

console.log("result:", result);
console.log("attempts:", attempts);

// ---------- durability ----------
// durability ควบคุมจังหวะการเขียน checkpoint → มีผลเฉพาะ graph ที่มี checkpointer
// "exit"  → เขียนครั้งเดียวตอนจบ (เร็วสุด แต่ถ้าโปรเซสตายกลางทางจะ resume ไม่ได้)
// "async" → เขียนแบบไม่รอ ระหว่างเริ่ม step ถัดไป (ค่าเริ่มต้น สมดุล)
// "sync"  → รอเขียนเสร็จก่อนเริ่ม step ถัดไป (ปลอดภัยสุด)
const durableGraph = builder.compile({ checkpointer: new MemorySaver() });
const config = { configurable: { thread_id: "durability-demo-1" } };

const durable = await durableGraph.invoke({}, { ...config, durability: "sync" });
console.log("\ndurability=sync:", durable);

let checkpoints = 0;
for await (const _snapshot of durableGraph.getStateHistory(config)) {
  checkpoints += 1;
}
console.log("checkpoints ที่บันทึก:", checkpoints);
