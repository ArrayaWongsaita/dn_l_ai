import { HumanMessage } from "@langchain/core/messages";
import { Command, MemorySaver, interrupt } from "@langchain/langgraph";
import { createAgent, tool } from "langchain";
import * as z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 51: interrupt ใน tool
 *
 * วาง interrupt() ไว้ใน tool ได้เลย
 * tool จะ pause ทุกครั้งที่ถูกเรียก จนกว่าจะมี resume value
 *
 * กฎสำคัญ:
 * - โค้ดก่อน interrupt() จะรันซ้ำเมื่อ resume → ต้อง idempotent
 * - อย่า wrap interrupt() ด้วย try/catch
 */

// ---------- ข้อ 1: tool ที่หยุดรออนุมัติเอง ----------
// สร้าง tool "send_email" (รับ to, subject) ที่ interrupt ถามก่อนส่งทุกครั้ง
// ถ้าค่า resume ไม่ใช่ true ให้คืน "ผู้ใช้ไม่อนุมัติ — ยกเลิกการส่งอีเมล" ไม่งั้นคืนข้อความว่าส่งแล้ว
// แนวทาง: เรียก interrupt({...}) ใน tool ได้เลย — ห้ามครอบด้วย try/catch และโค้ดก่อน interrupt ต้อง idempotent
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: agent + pause + resume ----------
// สร้าง agent (tool ข้อ 1 + MemorySaver) ขอ "ส่งอีเมลถึง bob@example.com เรื่องนัดประชุม"
// พิมพ์ __interrupt__ แล้ว resume ด้วย true และพิมพ์คำตอบสุดท้าย
// แนวทาง: ไม่ต้องใช้ middleware — interrupt ใน tool ทำให้ agent pause เอง
// 👉 เขียนโค้ดตรงนี้
