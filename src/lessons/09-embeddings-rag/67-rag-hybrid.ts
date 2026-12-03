import { HumanMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";
import { embed } from "../../services/embedding.service.js";
import { keywordScore, rrf } from "../../services/keyword.service.js";
import { buildRagPrompt, policyTexts } from "../../services/rag-demo.service.js";
import {
  openVectorDb,
  replaceChunks,
  searchChunks,
} from "../../services/vector-store.service.js";

/**
 * Lesson 67: Hybrid RAG (keyword + vector + RRF)
 *
 * keyword เก่งกับคำเฉพาะ/รหัส/ชื่อ
 * vector เก่งกับ paraphrase/ความหมาย
 * รวมผลด้วย Reciprocal Rank Fusion (RRF):
 *
 *   score = Σ 1 / (k + rank)   (ดู rrf() ใน src/services/keyword.service.ts)
 */

const question = "WFH ได้กี่วัน";

// ---------- ข้อ 1: vector ranking ----------
// index policyTexts ลง vector DB แล้วค้น 5 อันดับด้วย KNN เก็บเป็น array ของข้อความ (เรียงตามอันดับ)
// แนวทาง: openVectorDb + replaceChunks + searchChunks แบบ lesson 66
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: keyword ranking ----------
// ให้คะแนน keyword ทุก chunk ตัดตัวที่ได้ 0 ทิ้ง เรียงแล้วเก็บ 5 อันดับเป็น array ของข้อความ
// แนวทาง: chunk ที่ไม่ match เลยไม่ควรได้อันดับใน RRF
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: รวมด้วย RRF แล้วตอบ ----------
// รวมสอง ranking หยิบ 2 อันดับแรก พิมพ์ top ของแต่ละวิธี + ผลที่รวมแล้ว (score + text)
// จากนั้นตอบจาก context และปิด DB
// แนวทาง: rrf([vectorRanking, keywordRanking]) คืน [text, score][] เรียงแล้ว
// 👉 เขียนโค้ดตรงนี้
