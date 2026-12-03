import { keywordScore, rrf } from "../../services/keyword.service.js";
import { demoChunks, buildDemoIndex, searchDemo } from "../../services/rag-demo.service.js";

/**
 * Lesson 77: Hybrid search (vector + keyword + RRF)
 *
 * - vector เก่งเรื่องความหมาย/paraphrase
 * - keyword เก่งเรื่องคำเฉพาะ/ตัวเลข/รหัส
 *
 * รวมอันดับด้วย Reciprocal Rank Fusion (RRF):
 *   score = Σ 1 / (k + rank)   (ดู rrf() ใน src/services/keyword.service.ts)
 *
 * บทนี้โฟกัสที่ "การจัดอันดับ" ยังไม่เรียก LLM สร้างคำตอบ
 */

const question = "WFH ได้กี่วัน";

// ---------- ข้อ 1: vector ranking ----------
// สร้าง demo index แล้วค้น 5 อันดับด้วย vector พิมพ์อันดับ, rowid, text 60 ตัวแรก
// แนวทาง: buildDemoIndex() และ searchDemo(db, question, k)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: keyword ranking ----------
// ให้คะแนน keyword ทุก chunk ใน demoChunks (ตัดตัวที่ได้ 0) เก็บ 5 อันดับพร้อม id แล้วพิมพ์
// แนวทาง: map เป็น { id, text, score } → filter → sort → slice
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: รวมด้วย RRF ----------
// รวมสอง ranking ด้วย id ของ chunk แล้วพิมพ์ 3 อันดับแรก (score, id, text) จากนั้นปิด DB
// แนวทาง: vector ใช้ rowid, keyword ใช้ id (ค่าเดียวกัน) — rrf([ids1, ids2]) คืน [id, score][]
// 👉 เขียนโค้ดตรงนี้
