import { HumanMessage } from "@langchain/core/messages";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";
import { keywordScore } from "../../services/keyword.service.js";
import { demoChunks } from "../../services/rag-demo.service.js";

/**
 * Lesson 78: Reranking
 *
 * สมมติว่า retriever รอบแรกเป็น keyword (จัดอันดับหยาบ)
 * แล้วใช้ LLM อ่าน "คำถาม + chunk" พร้อมกันเพื่อจัดอันดับใหม่
 *
 * ในของจริงอาจใช้ cross-encoder model เป็น reranker
 */

const question = "WFH ได้กี่วัน";

// ---------- ข้อ 1: retrieve รอบแรก (หยาบ) ----------
// จัดอันดับ demoChunks ด้วย keyword เก็บ 5 อันดับเป็น candidates ({ id, text, score }) แล้วพิมพ์
// แนวทาง: keywordScore(question, chunk.text)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: rerank ด้วย LLM ----------
// ให้ LLM อ่านคำถาม + candidate ทุกตัว (รูป "[id] text") แล้วคืน id เรียงจากเกี่ยวข้องมากไปน้อย
// พิมพ์อันดับใหม่ (ข้าม id ที่ไม่มีใน candidates)
// แนวทาง: schema { ranking: number[] } + llm.withStructuredOutput (ของจริงอาจใช้ cross-encoder)
// 👉 เขียนโค้ดตรงนี้
