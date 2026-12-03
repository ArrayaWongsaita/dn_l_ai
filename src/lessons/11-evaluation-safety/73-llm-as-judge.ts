import { HumanMessage } from "@langchain/core/messages";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 73: LLM-as-judge
 *
 * คำตอบแบบปลายเปิดตรวจด้วย assert ไม่ได้
 * ใช้โมเดลอีกตัวให้คะแนนตาม rubric แล้ว parse เป็น object
 *
 * ข้อควรระวัง:
 * - judge ต้องมี rubric ชัดเจน
 * - อย่าใช้ judge ตัวเดียวกับผู้ตอบถ้าเป็นไปได้
 * - ควร calibrate กับคนเป็นระยะ
 */

// ---------- ข้อ 1: judge ----------
// schema ของผลตัดสิน: score (1–5) และ reason (string) แล้วสร้าง judge ที่คืน object ตาม schema
// แนวทาง: llm.withStructuredOutput(schema)
// 👉 เขียนโค้ดตรงนี้

const cases = [
  {
    question: "2 + 2 เท่ากับเท่าไร",
    answer: "4",
  },
  {
    question: "เมืองหลวงของประเทศไทยคืออะไร",
    answer: "กรุงเทพมหานคร",
  },
];

// ---------- ข้อ 2: ให้คะแนนตาม rubric ----------
// ส่งแต่ละ case ให้ judge พร้อม rubric "ให้คะแนน 1-5 ตามความถูกต้องและชัดเจน"
// ผ่านเมื่อ score >= 4 พิมพ์ PASS/FAIL + score + reason
// แนวทาง: prompt มี rubric, คำถาม และคำตอบที่จะตรวจ
// 👉 เขียนโค้ดตรงนี้
