import { HumanMessage } from "@langchain/core/messages";
import { createAgent, modelCallLimitMiddleware } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";

/**
 * Lesson 28: modelCallLimitMiddleware
 *
 * กัน agent วนเรียกโมเดลไม่จบ (และกันค่าใช้จ่ายบานปลาย)
 *
 * runLimit  = จำนวน model call สูงสุดต่อ 1 invocation
 * exitBehavior:
 *   "end"   → หยุดอย่างสุภาพ
 *   "error" → โยน error
 *
 * ตัวอย่าง: runLimit = 1 ทำให้ agent เรียก tool ได้
 * แต่ไม่มีโควตาสำหรับเรียกโมเดลรอบสองเพื่อสรุปคำตอบ
 */

// ---------- ข้อ 1: จำกัด model call ----------
// ตั้ง runLimit = 1 และให้หยุดอย่างสุภาพ (ไม่ throw)
// แนวทาง: modelCallLimitMiddleware({ runLimit, exitBehavior })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ดูว่า agent หยุดตรงไหน ----------
// สร้าง agent (calculateTool + middleware ข้อ 1) ถาม "123 * 45 เท่ากับเท่าไร"
// พิมพ์ทุก message (type + text 80 ตัวแรก) — ควรไม่มีคำตอบสุดท้าย เพราะโควตาหมดก่อน
// แนวทาง: รอบแรกโมเดลขอเรียก tool ได้ แต่ไม่เหลือโควตาเรียกรอบสองเพื่อสรุป
// 👉 เขียนโค้ดตรงนี้
