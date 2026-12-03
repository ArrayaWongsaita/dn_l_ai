import "dotenv/config";
import { HumanMessage } from "@langchain/core/messages";
import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import { createAgent } from "langchain";
import pg from "pg";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 24: Postgres — คุยต่อหลัง "รีสตาร์ท"
 *
 * จำลองการปิดโปรเซสแล้วเปิดใหม่:
 * - saver ตัวแรกเขียนบทสนทนาลง DB แล้วปิด
 * - saver ตัวใหม่ (เหมือนโปรเซสใหม่) อ่าน thread เดิมกลับมา
 *
 * จากนั้นตรวจดูว่ามี checkpoint อยู่ใน DB จริง
 */

const connectionString = process.env.LANGGRAPH_DATABASE_URL;

if (!connectionString) {
  throw new Error("ยังไม่ได้ตั้งค่า LANGGRAPH_DATABASE_URL ใน .env");
}

const threadId = "pg-resume-1";
const config = { configurable: { thread_id: threadId } };

// ---------- รอบที่ 1: เขียนลง DB แล้วปิด connection ----------
const saver1 = PostgresSaver.fromConnString(connectionString);
await saver1.setup();
await saver1.deleteThread(threadId); // เริ่ม demo ใหม่ทุกครั้ง

const agent1 = createAgent({
  model: llm,
  tools: [],
  systemPrompt: "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ",
  checkpointer: saver1,
});

await agent1.invoke(
  { messages: [new HumanMessage("ฉันชื่อนนท์ จำไว้ให้ดี")] },
  config,
);

await saver1.end();
console.log("รอบที่ 1: เขียนลง Postgres แล้ว ปิด connection");

// ---------- รอบที่ 2: เปิด saver ใหม่ เหมือนโปรเซสใหม่ ----------
const saver2 = PostgresSaver.fromConnString(connectionString);
const agent2 = createAgent({
  model: llm,
  tools: [],
  systemPrompt: "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ",
  checkpointer: saver2,
});

const result = await agent2.invoke(
  { messages: [new HumanMessage("ฉันชื่ออะไร")] },
  config,
);

console.log("รอบที่ 2 (saver ใหม่):", result.messages.at(-1)?.text);

await saver2.end();

// ---------- ตรวจตารางใน DB ----------
const client = new pg.Client({ connectionString });
await client.connect();

const checkpoints = await client.query(
  "SELECT count(*)::int AS count FROM checkpoints WHERE thread_id = $1",
  [threadId],
);

console.log("\nDB check:");
console.log("- checkpoints:", checkpoints.rows[0]?.count);

await client.end();
