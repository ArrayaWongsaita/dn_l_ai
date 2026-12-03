import { HumanMessage } from "@langchain/core/messages";
import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import { createAgent } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";
import { env } from "../../configs/env.config.js";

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

const connectionString = env.LANGGRAPH_DATABASE_URL;

// ---------- ข้อ 1: สร้าง PostgresSaver แล้ว setup ----------
// ต่อ Postgres ด้วย connectionString แล้วสร้างตารางของ checkpointer
// แนวทาง: PostgresSaver.fromConnString(...) แล้ว await .setup() (เรียกซ้ำได้ ไม่ error)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ใช้กับ agent ----------
// สร้าง agent ที่ใช้ checkpointer จากข้อ 1 แล้ว invoke "ฉันชื่อนนท์ จำชื่อนี้ไว้นะ" ใน thread "pg-demo-1"
// พิมพ์คำตอบ แล้วปิด connection ของ checkpointer
// แนวทาง: ส่ง checkpointer ให้ createAgent เหมือน MemorySaver — ปิดด้วย .end()
// 👉 เขียนโค้ดตรงนี้
