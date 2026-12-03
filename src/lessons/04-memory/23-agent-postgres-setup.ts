import "dotenv/config";
import { HumanMessage } from "@langchain/core/messages";
import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import { createAgent } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";

/**
 * Lesson 23: Postgres checkpointer — setup
 *
 * MemorySaver เก็บใน RAM → ปิดโปรเซสหาย
 * PostgresSaver เก็บ checkpoint ลง Postgres → อยู่ข้ามโปรเซส
 *
 * ขั้นตอน:
 * 1. ต่อ Postgres ด้วย connection string
 * 2. เรียก setup() ครั้งแรกเพื่อสร้างตาราง
 * 3. ส่ง checkpointer ให้ createAgent แล้วใช้ thread_id เหมือนเดิม
 *
 * หมายเหตุ: Postgres ใช้เก็บ checkpoint อย่างเดียว (ไม่ต้องมี pgvector)
 * งาน vector ทั้งหมดในคอร์สนี้ใช้ sqlite-vec
 */

const connectionString = process.env.LANGGRAPH_DATABASE_URL;

if (!connectionString) {
  throw new Error("ยังไม่ได้ตั้งค่า LANGGRAPH_DATABASE_URL ใน .env");
}

const checkpointer = PostgresSaver.fromConnString(connectionString);

// สร้างตาราง checkpoints / checkpoint_blobs / checkpoint_writes / checkpoint_migrations
// เรียกซ้ำได้ ไม่ error (idempotent)
await checkpointer.setup();

const agent = createAgent({
  model: llm,
  tools: [calculateTool],
  systemPrompt: "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ",
  checkpointer,
});

const config = { configurable: { thread_id: "pg-demo-1" } };

const result = await agent.invoke(
  { messages: [new HumanMessage("ฉันชื่อนนท์ จำชื่อนี้ไว้นะ")] },
  config,
);

console.log("AI:", result.messages.at(-1)?.text);
console.log("(agent ไม่รู้ว่ามี Postgres — checkpointer เก็บ state ให้เบื้องหลัง)");
console.log("บันทึกลง Postgres แล้ว (thread: pg-demo-1)");

await checkpointer.end();
