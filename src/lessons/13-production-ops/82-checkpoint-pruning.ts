import "dotenv/config";
import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import pg from "pg";
import * as z from "zod";

/**
 * Lesson 82: Checkpoint pruning
 *
 * เมื่อใช้ PostgresSaver นาน ๆ ตาราง checkpoints จะโตเรื่อย ๆ
 * ควรมี retention policy / prune เป็นระยะ
 *
 * prune([threadId], { strategy: "keep_latest" })
 * = เก็บ checkpoint ล่าสุดของแต่ละ namespace ใน thread ไว้ ลบที่เก่ากว่า
 * prune([threadId], { strategy: "delete" })
 * = ลบทั้ง thread
 *
 * ข้อควรระวัง: ลบ checkpoint เก่าแล้วจะ time travel (lesson 48) กลับไปจุดนั้นไม่ได้
 */

const connectionString = process.env.LANGGRAPH_DATABASE_URL;

if (!connectionString) {
  throw new Error("ยังไม่ได้ตั้งค่า LANGGRAPH_DATABASE_URL ใน .env");
}

const threadId = "prune-demo-1";
const config = { configurable: { thread_id: threadId } };

const State = new StateSchema({
  count: z.number().default(0),
});

const saver = PostgresSaver.fromConnString(connectionString);
await saver.setup();
await saver.deleteThread(threadId); // เริ่ม demo ใหม่ทุกครั้ง

const graph = new StateGraph(State)
  .addNode("tick", (state) => ({ count: state.count + 1 }))
  .addEdge(START, "tick")
  .addEdge("tick", END)
  .compile({ checkpointer: saver });

await graph.invoke({ count: 0 }, config);
await graph.invoke({}, config);
await graph.invoke({}, config);

const client = new pg.Client({ connectionString });
await client.connect();

const countCheckpoints = async () => {
  const result = await client.query(
    "SELECT count(*)::int AS count FROM checkpoints WHERE thread_id = $1",
    [threadId],
  );

  return result.rows[0]?.count as number;
};

console.log("checkpoints ก่อน prune:", await countCheckpoints());

await saver.prune([threadId], { strategy: "keep_latest" });

console.log("checkpoints หลัง prune:", await countCheckpoints());

const state = await graph.getState(config);
console.log("state ล่าสุดยังอยู่:", state.values);

// ทำงานต่อจาก checkpoint ล่าสุดได้ตามปกติ
const next = await graph.invoke({}, config);
console.log("invoke ต่อหลัง prune:", next);

// ---------- ลบทั้ง thread ----------
await saver.prune([threadId], { strategy: "delete" });
console.log("\nหลัง prune แบบ delete:", await countCheckpoints(), "checkpoints");

await client.end();
await saver.end();
