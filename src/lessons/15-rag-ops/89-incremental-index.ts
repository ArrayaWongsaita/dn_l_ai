import fs from "node:fs";
import { createHash } from "node:crypto";
import type Database from "better-sqlite3";
import { env } from "../../configs/env.config.js";
import { embed } from "../../services/embedding.service.js";
import {
  openVectorDb,
  searchChunks,
  type VectorChunk,
} from "../../services/vector-store.service.js";

/**
 * Lesson 89: Incremental indexing + embedding cache
 *
 * ปัญหาของ lesson 62–67: rebuild index แล้ว embed ใหม่ทั้งชุดทุกครั้ง
 * วิธีที่ถูกกว่า:
 * 1. hash (ชื่อโมเดล + ข้อความ) → ถ้า cache มี vector เดิม ใช้ซ้ำ
 *    (ใส่ชื่อโมเดลใน key เพราะเปลี่ยนโมเดลแล้ว vector เดิมใช้ไม่ได้)
 * 2. embed เฉพาะ chunk ที่ใหม่/เปลี่ยน
 * 3. เขียนลง DB เฉพาะ rowid ที่ใหม่หรือเนื้อหาเปลี่ยน (ที่เหมือนเดิมไม่แตะ)
 * 4. ลบ chunk ที่ไม่มีในเอกสารแล้ว
 */

const CACHE_PATH = "data/embedding-cache.json";

type Cache = Record<string, number[]>;

function hashText(text: string): string {
  return createHash("sha256")
    .update(env.EMBEDDING_MODEL)
    .update("\0")
    .update(text)
    .digest("hex");
}

function loadCache(): Cache {
  if (!fs.existsSync(CACHE_PATH)) return {};

  return JSON.parse(fs.readFileSync(CACHE_PATH, "utf8")) as Cache;
}

function saveCache(cache: Cache) {
  fs.mkdirSync("data", { recursive: true });
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache), "utf8");
}

// ---------- ข้อ 1: embedWithCache ----------
// เขียน async function embedWithCache(texts: string[]) ที่:
//   - ใช้ vector จาก cache ถ้ามี (key = hashText(text))
//   - embed เฉพาะข้อความที่ไม่มีใน cache ในครั้งเดียว แล้วเก็บลง cache + saveCache
//   - คืน { vectors (เรียงตาม texts), embedded (จำนวนที่ embed ใหม่), cacheSize }
// แนวทาง: เก็บ { text, index } ของตัวที่หายไว้ เพื่อเอา vector ใหม่กลับไปวางตำแหน่งเดิม
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: indexChunks (incremental) ----------
// เขียน async function indexChunks(db: Database.Database, chunks: VectorChunk[]) ที่:
//   - อ่านแถวที่มีอยู่ใน vec_chunks (rowid, text, source, category)
//   - หา chunk ที่ใหม่หรือ text/source/category เปลี่ยน และ rowid ที่ไม่มีใน chunks แล้ว
//   - embed เฉพาะที่เปลี่ยน (ผ่าน embedWithCache) แล้วใน transaction เดียว: ลบที่หายไป + เขียนที่เปลี่ยน
//   - คืน { written, deleted, unchanged, embedded, cacheSize }
// แนวทาง: vec0 ไม่มี UPSERT ต้อง DELETE rowid เดิมก่อน INSERT — rowid ส่งเป็น BigInt
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: ทดลอง 4 สถานการณ์ ----------
// เปิด DB ล้าง vec_chunks และลบไฟล์ cache ก่อน แล้วเรียก indexChunks พร้อมพิมพ์ผลหลังแต่ละขั้น:
//   1. index ครั้งแรก 3 chunks (ลาพักร้อน / ลาป่วย / WFH) — vector ใส่ [] ไว้ก่อน
//   2. เพิ่ม chunk 4 (เบิกค่าเดินทาง)            → ควร written 1, embedded 1
//   3. แก้ข้อความ chunk 2                          → ควร written 1
//   4. ลบ chunk 3                                  → ควร deleted 1, embedded 0
// สุดท้ายค้น "ลาป่วยได้กี่วัน" 3 อันดับ (ต้องเห็นข้อความใหม่ของ chunk 2) แล้วปิด DB
// แนวทาง: openVectorDb(), fs.rmSync(CACHE_PATH, { force: true }), searchChunks(db, vector, k)
// 👉 เขียนโค้ดตรงนี้
