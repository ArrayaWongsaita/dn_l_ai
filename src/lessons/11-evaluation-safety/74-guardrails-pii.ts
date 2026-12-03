import { HumanMessage } from "@langchain/core/messages";
import { createAgent, piiMiddleware } from "langchain";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 74: Guardrails — PII
 *
 * ก่อนส่งข้อความเข้าโมเดล ควร redact ข้อมูลส่วนบุคคล
 * และ redact คำตอบก่อนแสดงให้ผู้ใช้ถ้าจำเป็น
 *
 * piiMiddleware รองรับ email / credit_card / ip / mac_address / url
 * และ custom detector (regex/function)
 */

// ---------- ข้อ 1: ตั้งค่า PII guard ----------
// redact email ทั้งขาเข้า (ก่อนถึงโมเดล) และขาออก (ก่อนแสดงผู้ใช้)
// แนวทาง: piiMiddleware("email", { strategy, applyToInput, applyToOutput })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ทดสอบ ----------
// สร้าง agent (tools: [] + middleware ข้อ 1) ส่ง
// "อีเมลของฉันคือ somchai@example.com ช่วยยืนยันว่าคุณเห็นอีเมลอะไร" แล้วพิมพ์คำตอบ
// ควรเห็น [REDACTED_EMAIL] แทนอีเมลจริง
// แนวทาง: middleware: [emailGuard]
// 👉 เขียนโค้ดตรงนี้
