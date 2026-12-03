import type Database from "better-sqlite3";
import { embed } from "./embedding.service.js";
import {
  openVectorDb,
  replaceChunks,
  searchChunks,
  type VectorMatch,
} from "./vector-store.service.js";

/**
 * ชุดข้อมูลตัวอย่างสำหรับ lesson 65–67, 77–80, 87
 * ใช้ร่วมกันเพื่อไม่ต้อง copy เอกสาร/ขั้นตอน index ซ้ำ
 */
export const demoChunks = [
  {
    id: 1,
    text: "พนักงานใหม่มีสิทธิลาพักร้อน 10 วันต่อปี เมื่อทำงานครบ 1 ปีเพิ่มเป็น 15 วัน",
    source: "handbook",
    category: "leave",
  },
  {
    id: 2,
    text: "การลาป่วยต้องแจ้งหัวหน้าก่อนเริ่มงาน และแนบใบรับรองแพทย์หากลาเกิน 3 วัน",
    source: "handbook",
    category: "leave",
  },
  {
    id: 3,
    text: "บริษัทมีประกันสุขภาพให้พนักงานทุกคน เริ่มมีผลหลังผ่านทดลองงาน 120 วัน",
    source: "handbook",
    category: "benefit",
  },
  {
    id: 4,
    text: "การเบิกค่าเดินทางต้องมีใบเสร็จและส่งภายใน 30 วันนับจากวันที่ใช้จ่าย",
    source: "finance",
    category: "expense",
  },
  {
    id: 5,
    text: "พนักงานสามารถทำงานจากบ้านได้ 2 วันต่อสัปดาห์ โดยแจ้งหัวหน้าล่วงหน้า",
    source: "handbook",
    category: "wfh",
  },
  {
    id: 6,
    text: "รหัสผ่านต้องมีความยาวอย่างน้อย 12 ตัวอักษร และเปลี่ยนทุก 90 วัน",
    source: "it",
    category: "security",
  },
  {
    id: 7,
    text: "พนักงานที่ทำงานครบ 1 ปีได้รับวันลาพักร้อน 15 วัน และทำงานจากบ้านได้ 1 วันต่อสัปดาห์",
    source: "handbook",
    category: "mixed",
  },
];

/** นโยบายพื้นฐาน 5 ข้อ (id 1–5) ใช้ใน lesson 65–67 */
export const policyTexts = demoChunks.slice(0, 5).map((chunk) => chunk.text);

/** prompt RAG มาตรฐาน: ตอบจาก context เท่านั้น */
export function buildRagPrompt(context: string, question: string): string {
  return [
    "ตอบคำถามโดยใช้ข้อมูลต่อไปนี้เท่านั้น",
    "ถ้าไม่พบคำตอบให้บอกว่าไม่พบข้อมูล",
    "",
    context,
    "",
    `คำถาม: ${question}`,
  ].join("\n");
}

export async function buildDemoIndex(): Promise<Database.Database> {
  const vectors = await embed(demoChunks.map((chunk) => chunk.text));
  const db = openVectorDb();

  replaceChunks(
    db,
    demoChunks.map((chunk, index) => ({
      id: chunk.id,
      text: chunk.text,
      source: chunk.source,
      category: chunk.category,
      vector: vectors[index]!,
    })),
  );

  return db;
}

export async function searchDemo(
  db: Database.Database,
  question: string,
  k = 5,
): Promise<VectorMatch[]> {
  const [queryVector] = await embed([question]);

  return searchChunks(db, queryVector!, k);
}
