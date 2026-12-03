import { HumanMessage } from "@langchain/core/messages";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";
import { buildDemoIndex, searchDemo } from "../../services/rag-demo.service.js";

/**
 * Lesson 87: RAG citations + faithfulness
 *
 * - บังคับให้คำตอบอ้างอิงแหล่งที่มา [1], [2]
 * - ตรวจ citation ว่ามีจริง
 * - ใช้ LLM-as-judge ตรวจว่าเนื้อหาที่ตอบ "supported by context" ไหม
 * - วัด context precision จาก labeled relevant ids
 */

const question = "ลาพักร้อนได้กี่วัน";
// chunk ที่ตอบเรื่องลาพักร้อนได้จริง: 1 (พนักงานใหม่) และ 7 (ครบ 1 ปี)
const relevantIds = new Set([1, 7]);

// ---------- ข้อ 1: retrieve + context ที่มีเลขอ้างอิง ----------
// ค้น 2 chunk แล้วสร้าง context รูป "[1] (id=<rowid>) <text>"
// แนวทาง: buildDemoIndex() + searchDemo(db, question, 2)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ตอบพร้อม citation ----------
// ให้โมเดลตอบจาก context เท่านั้น และต้องอ้างอิง [1], [2] ท้ายประโยค
// พิมพ์คำตอบ และตรวจว่ามี citation จริงไหม
// แนวทาง: regex /\[[12]\]/
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: faithfulness ด้วย LLM-as-judge ----------
// ให้ judge ตรวจว่าคำตอบถูกสนับสนุนโดย context ไหม คืน faithful (boolean), score (0–1), reason
// แนวทาง: withStructuredOutput + prompt ที่มีทั้ง Context และ Answer
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 4: context precision ----------
// คำนวณสัดส่วน chunk ที่ดึงมาซึ่งอยู่ใน relevantIds พิมพ์ (ทศนิยม 2 ตำแหน่ง) พร้อม id ที่ดึงมา แล้วปิด DB
// แนวทาง: precision = จำนวนที่เกี่ยวข้องจริง / จำนวนที่ดึงมา
// 👉 เขียนโค้ดตรงนี้
