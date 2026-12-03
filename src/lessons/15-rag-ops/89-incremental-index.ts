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

async function embedWithCache(texts: string[]) {
  const cache = loadCache();
  const vectors: number[][] = new Array(texts.length);
  const missing: Array<{ text: string; index: number }> = [];

  texts.forEach((text, index) => {
    const cached = cache[hashText(text)];

    if (cached) {
      vectors[index] = cached;
    } else {
      missing.push({ text, index });
    }
  });

  if (missing.length > 0) {
    const newVectors = await embed(missing.map((item) => item.text));

    missing.forEach((item, index) => {
      const vector = newVectors[index]!;
      vectors[item.index] = vector;
      cache[hashText(item.text)] = vector;
    });

    saveCache(cache);
  }

  return {
    vectors,
    embedded: missing.length,
    cacheSize: Object.keys(cache).length,
  };
}

async function indexChunks(db: Database.Database, chunks: VectorChunk[]) {
  // สิ่งที่อยู่ใน DB ตอนนี้ (rowid → เนื้อหา + metadata)
  const existing = new Map(
    (
      db.prepare("SELECT rowid, text, source, category FROM vec_chunks").all() as Array<{
        rowid: number;
        text: string;
        source: string;
        category: string;
      }>
    ).map((row) => [row.rowid, row]),
  );

  // หาเฉพาะ chunk ที่ใหม่ หรือเนื้อหา/metadata เปลี่ยน
  const changed = chunks.filter((chunk) => {
    const row = existing.get(chunk.id);
    return (
      !row ||
      row.text !== chunk.text ||
      row.source !== chunk.source ||
      row.category !== chunk.category
    );
  });
  const removedIds = [...existing.keys()].filter(
    (rowid) => !chunks.some((chunk) => chunk.id === rowid),
  );

  // embed เฉพาะที่เปลี่ยน (และยังใช้ cache ซ้ำได้อีกชั้น)
  const { vectors, embedded, cacheSize } = await embedWithCache(
    changed.map((chunk) => chunk.text),
  );

  const insert = db.prepare(
    "INSERT INTO vec_chunks(rowid, embedding, source, category, text) VALUES (?, ?, ?, ?, ?)",
  );
  const remove = db.prepare("DELETE FROM vec_chunks WHERE rowid = ?");

  db.transaction(() => {
    for (const rowid of removedIds) remove.run(BigInt(rowid));

    // vec0 ไม่มี UPSERT → ลบแถวเดิม (ถ้ามี) แล้ว insert ใหม่
    changed.forEach((chunk, index) => {
      remove.run(BigInt(chunk.id));
      insert.run(
        BigInt(chunk.id),
        new Float32Array(vectors[index]!),
        chunk.source,
        chunk.category,
        chunk.text,
      );
    });
  })();

  return {
    written: changed.length,
    deleted: removedIds.length,
    unchanged: chunks.length - changed.length,
    embedded,
    cacheSize,
  };
}

// ---------- demo ----------
const db = openVectorDb();
db.exec("DELETE FROM vec_chunks");
fs.rmSync(CACHE_PATH, { force: true });

const chunks: VectorChunk[] = [
  { id: 1, text: "ลาพักร้อน 10 วันต่อปี", source: "hr", category: "leave", vector: [] },
  { id: 2, text: "ลาป่วยต้องแจ้งหัวหน้า", source: "hr", category: "leave", vector: [] },
  { id: 3, text: "WFH ได้ 2 วันต่อสัปดาห์", source: "hr", category: "wfh", vector: [] },
];

console.log("1) initial index:", await indexChunks(db, chunks));

chunks.push({
  id: 4,
  text: "เบิกค่าเดินทางภายใน 30 วัน",
  source: "finance",
  category: "expense",
  vector: [],
});
console.log("2) add chunk 4:", await indexChunks(db, chunks));

const sickLeave = chunks.find((chunk) => chunk.id === 2)!;
sickLeave.text = "ลาป่วยได้ 30 วันต่อปี และต้องแนบใบรับรองแพทย์";
console.log("3) update chunk 2:", await indexChunks(db, chunks));

chunks.splice(chunks.findIndex((chunk) => chunk.id === 3), 1);
console.log("4) delete chunk 3:", await indexChunks(db, chunks));

const rows = searchChunks(db, (await embed(["ลาป่วยได้กี่วัน"]))[0]!, 3);
console.log("\nsearch 'ลาป่วยได้กี่วัน' (chunk 2 ถูก update):");
for (const row of rows) {
  console.log("-", row.text);
}

db.close();
