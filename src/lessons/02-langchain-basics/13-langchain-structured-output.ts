import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 13: Structured output
 *
 * เทียบกับ lesson 03:
 * - 03 เขียน JSON mode + JSON.parse + safeParse เอง
 * - 13 ใช้ withStructuredOutput() ให้ LangChain จัดการทั้งหมด
 *
 * ผลลัพธ์ที่ได้เป็น object ตาม zod schema พร้อม type ที่ถูกต้อง
 */

// ---------- ข้อ 1: schema พร้อมคำอธิบาย ----------
// สร้าง zod schema ของนักเรียน: name, age (int), grade (0–4), subjects (array)
// ใส่ .describe() ทุก field ให้โมเดลรู้ว่าแต่ละ field คืออะไร
// แนวทาง: z.object({ ... }) แบบ lesson 03 แต่เพิ่ม .describe("...")
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ให้ LangChain จัดการ structured output ----------
// ขอ "ข้อมูลนักเรียนสมมติ 1 คน" แล้วพิมพ์ object ที่ได้ + ชื่อ อายุ GPA (ไม่ต้อง JSON.parse เอง)
// แนวทาง: llm.withStructuredOutput(schema) คืนโมเดลที่ invoke แล้วได้ object ตาม schema
// 👉 เขียนโค้ดตรงนี้
