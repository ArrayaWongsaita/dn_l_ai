import { buildDemoIndex, searchDemo } from "../../services/rag-demo.service.js";

/**
 * Lesson 80: RAG evaluation — retrieval metrics
 *
 * วัดคุณภาพ "ตัวค้น" ก่อนวัดคำตอบ:
 * - Hit@1  : อันดับ 1 ถูกไหม
 * - Hit@3  : มีคำตอบใน top 3 ไหม
 * - MRR    : mean reciprocal rank ของคำตอบที่ถูก
 *
 * ต้องมี labeled dataset: question → chunk id ที่ถูกต้อง
 */

const dataset = [
  { question: "ลาพักร้อนได้กี่วัน", expectedId: 1 },
  { question: "ลาป่วยต้องแจ้งใคร", expectedId: 2 },
  { question: "ประกันสุขภาพเริ่มเมื่อไหร่", expectedId: 3 },
  { question: "WFH ได้กี่วันต่อสัปดาห์", expectedId: 5 },
  { question: "ทำงานจากบ้านได้กี่วันต่อสัปดาห์", expectedId: 5 },
  { question: "รหัสผ่านต้องยาวเท่าไหร่", expectedId: 6 },
];

// ---------- ข้อ 1: วัด retrieval metrics ----------
// ค้นทุกคำถามใน dataset (k = 3) หา rank ของ expectedId (ไม่เจอ = 0)
// พิมพ์ PASS/MISS + rank ของแต่ละคำถาม แล้วสรุป Hit@1, Hit@3, MRR (ทศนิยม 2 ตำแหน่ง) และปิด DB
// แนวทาง: rank = ids.indexOf(expectedId) + 1 — MRR = ค่าเฉลี่ยของ 1/rank (rank 0 ได้ 0)
// 👉 เขียนโค้ดตรงนี้
