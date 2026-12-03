import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 15: Streaming ด้วย LangChain
 *
 * เทียบกับ lesson 06:
 * - 06 อ่าน SSE + แปลง JSON เอง
 * - 15 ใช้ llm.stream() ได้ async iterable ของ AIMessageChunk
 *
 * chunk.text คือข้อความส่วนที่เพิ่มเข้ามาในรอบนั้น
 */

// ---------- ข้อ 1: stream คำตอบ ----------
// ขอ "เล่าเรื่องตลกสั้น ๆ 1 เรื่อง" แบบ stream พิมพ์ทีละ chunk (ไม่ขึ้นบรรทัดใหม่)
// แล้วสรุปท้ายว่าได้กี่ตัวอักษร
// แนวทาง: llm.stream(...) คืน async iterable — ใช้ for await และ chunk.text
// 👉 เขียนโค้ดตรงนี้
