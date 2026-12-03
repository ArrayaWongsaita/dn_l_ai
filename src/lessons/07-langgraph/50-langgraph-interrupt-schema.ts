import {
  Command,
  END,
  MemorySaver,
  START,
  StateGraph,
  StateSchema,
  interrupt,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 50: interrupt + responseSchema
 *
 * responseSchema ช่วย validate ค่าที่ส่งกลับมา resume
 * ถ้าค่าผิดรูปจะได้ error แทนที่จะพังเงียบ ๆ
 *
 * ต้องใช้ @langchain/langgraph >= 1.4.16
 */

// ---------- ข้อ 1: schema ของค่าที่ใช้ resume ----------
// Decision มี approved (boolean) และ note (string ค่าเริ่มต้น "")
// แนวทาง: z.object + .default("")
// 👉 เขียนโค้ดตรงนี้

const State = new StateSchema({
  approved: z.boolean().default(false),
  note: z.string().default(""),
});

// ---------- ข้อ 2: interrupt ที่ validate ค่า resume ----------
// node "approval" หยุดถาม "อนุมัติหรือไม่?" (details: "คำขอลบข้อมูล") แล้วเอา approved + note ลง state
// แนวทาง: interrupt(value, { responseSchema: Decision }) — ค่าที่คืนมีชนิดตาม schema
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: หยุด แล้ว resume ด้วยค่าที่ไม่ครบ ----------
// invoke ครั้งแรกพิมพ์ __interrupt__ แล้ว resume ด้วย { approved: true } อย่างเดียว
// state สุดท้ายต้องมี note เป็น "" (เติมจาก default)
// แนวทาง: new Command({ resume: {...} })
// 👉 เขียนโค้ดตรงนี้
