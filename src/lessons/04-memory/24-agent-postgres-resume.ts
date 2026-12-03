import { HumanMessage } from "@langchain/core/messages";
import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import { createAgent } from "langchain";
import pg from "pg";
import { llm } from "../../configs/langchain.config.js";
import { env } from "../../configs/env.config.js";

/**
 * Lesson 24: Postgres — คุยต่อหลัง "รีสตาร์ท"
 *
 * จำลองการปิดโปรเซสแล้วเปิดใหม่:
 * - saver ตัวแรกเขียนบทสนทนาลง DB แล้วปิด
 * - saver ตัวใหม่ (เหมือนโปรเซสใหม่) อ่าน thread เดิมกลับมา
 *
 * จากนั้นตรวจดูว่ามี checkpoint อยู่ใน DB จริง
 */

const connectionString = env.LANGGRAPH_DATABASE_URL;

const threadId = "pg-resume-1";
const config = { configurable: { thread_id: threadId } };

// ---------- ข้อ 1: รอบที่ 1 — เขียนลง DB แล้วปิด connection ----------
// สร้าง saver ตัวแรก setup + ลบ thread เดิมทิ้ง (ให้ demo เริ่มใหม่ทุกครั้ง)
// สร้าง agent (tools: []) แล้วบอก "ฉันชื่อนนท์ จำไว้ให้ดี" จากนั้นปิด saver
// แนวทาง: saver.deleteThread(threadId) และ saver.end()
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: รอบที่ 2 — เปิด saver ใหม่ เหมือนโปรเซสใหม่ ----------
// สร้าง saver + agent ตัวใหม่ (ไม่ต้อง setup ซ้ำ) แล้วถาม "ฉันชื่ออะไร" ใน thread เดิม
// แนวทาง: ใช้ config เดิม — ข้อมูลมาจาก DB ไม่ใช่จาก RAM
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: ตรวจตารางใน DB ----------
// นับจำนวนแถวในตาราง checkpoints ของ thread นี้ด้วย pg ตรง ๆ แล้วพิมพ์
// แนวทาง: new pg.Client({ connectionString }) + query แบบมี parameter ($1)
// 👉 เขียนโค้ดตรงนี้
