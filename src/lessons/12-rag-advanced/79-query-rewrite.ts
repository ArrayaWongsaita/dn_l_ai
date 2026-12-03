import { HumanMessage } from "@langchain/core/messages";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";
import { buildDemoIndex, searchDemo } from "../../services/rag-demo.service.js";

/**
 * Lesson 79: Query rewriting / multi-query
 *
 * คำถามของผู้ใช้อาจสั้นหรือกำกวม
 * ให้ LLM เขียนคำถามใหม่ 2-3 แบบ แล้วค้นทุกแบบ
 * จากนั้นรวมผลและตัด duplicate
 */

const question = "WFH ได้กี่วัน";

// ---------- ข้อ 1: เขียนคำถามใหม่หลายแบบ ----------
// ให้ LLM เขียนคำถามค้นหาใหม่ 1–3 แบบที่ความหมายเหมือนเดิม (ภาษาไทย คงคำสำคัญ) แล้วพิมพ์
// แนวทาง: schema { queries: string[] } ที่จำกัด .min(1).max(3) + withStructuredOutput
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ค้นทุกแบบ แล้วรวมผล ----------
// ค้นทุก query (k = 3) รวมผลโดยตัดตัวซ้ำ (ใช้ text เป็น key) เรียงตาม distance น้อยไปมาก เก็บ 3 ตัว
// พิมพ์ source, distance, text แล้วปิด DB
// แนวทาง: buildDemoIndex() + searchDemo() และ Map เพื่อตัด duplicate
// 👉 เขียนโค้ดตรงนี้
