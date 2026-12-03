import { HumanMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";
import { keywordScore } from "../../services/keyword.service.js";
import { buildRagPrompt, policyTexts } from "../../services/rag-demo.service.js";

/**
 * Lesson 65: RAG แบบ keyword (ยังไม่ใช้ embeddings)
 *
 * ขั้นตอน RAG พื้นฐาน:
 * 1. chunk เอกสาร (ใช้ policyTexts ที่แบ่งไว้แล้ว)
 * 2. ให้คะแนน chunk เทียบกับคำถาม
 * 3. หยิบ top-k
 * 4. ยัด context ให้โมเดลตอบ
 *
 * ภาษาไทยไม่มีช่องว่างระหว่างคำ → keywordScore ใช้ bigram (2 ตัวอักษร) ช่วยจับคำ
 * (ดู src/services/keyword.service.ts)
 */

const question = "ลาพักร้อนได้กี่วัน";

// ---------- ข้อ 1: retrieve ด้วย keyword ----------
// ให้คะแนนทุก chunk ใน policyTexts เทียบกับคำถาม เรียงมากไปน้อย หยิบ 2 อันดับแรก แล้วพิมพ์คะแนน + chunk
// แนวทาง: keywordScore(question, chunk) — map → sort → slice
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ตอบจาก context ----------
// รวม chunk ที่ได้เป็น context แบบมีเลขกำกับ "[1] ...", "[2] ..." แล้วให้โมเดลตอบ
// แนวทาง: buildRagPrompt(context, question) สร้าง prompt ให้ — ส่งเป็น HumanMessage
// 👉 เขียนโค้ดตรงนี้
