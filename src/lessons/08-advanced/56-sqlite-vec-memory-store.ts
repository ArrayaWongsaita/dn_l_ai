import fs from "node:fs";
import Database from "better-sqlite3";
import * as sqliteVec from "sqlite-vec";
import { embed } from "../../services/embedding.service.js";

/**
 * Lesson 56: Long-term memory + semantic search ด้วย sqlite-vec
 *
 * lesson 55 ใช้ InMemoryStore (หายเมื่อปิดโปรเซส)
 * lesson นี้สร้าง memory store ที่ "อยู่ถาวร + ค้นด้วยความหมายได้" เองบน SQLite
 *
 * แนวคิดเดียวกับ store ของ LangGraph:
 * - namespace = path ของข้อมูล เช่น ["user-1", "memories"]
 * - key       = ชื่อรายการใน namespace นั้น
 * - value     = JSON อะไรก็ได้
 * - search    = embed คำถาม แล้วหา memory ที่ใกล้ที่สุด "ภายใน namespace เดียวกัน"
 *
 * โครงสร้าง 2 ตาราง:
 * - memories        → ตารางปกติ เก็บ namespace/key/value (UNIQUE ต่อ namespace+key)
 * - memory_vectors  → vec0 เก็บ embedding โดยใช้ rowid เดียวกับ memories
 *
 * distance_metric=cosine → score = 1 - distance (1 = ความหมายเหมือนกันมาก)
 */

type MemoryValue = Record<string, unknown>;

type MemoryItem = {
  namespace: string[];
  key: string;
  value: MemoryValue;
  score: number;
};

class SqliteMemoryStore {
  private db: Database.Database;

  constructor(path: string) {
    this.db = new Database(path);
    sqliteVec.load(this.db);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS memories (
        id INTEGER PRIMARY KEY,
        namespace TEXT NOT NULL,
        key TEXT NOT NULL,
        value TEXT NOT NULL,
        UNIQUE (namespace, key)
      );

      CREATE VIRTUAL TABLE IF NOT EXISTS memory_vectors USING vec0(
        embedding float[1024] distance_metric=cosine,
        namespace text
      );
    `);
  }

  // ["user-1", "memories"] → "user-1/memories"
  private ns(namespace: string[]): string {
    return namespace.join("/");
  }

  // ---------- ข้อ 1: put — เพิ่มหรือแก้ memory ----------
  // embed JSON ของ value แล้วใน transaction เดียว:
  //   - insert ลง memories ถ้า (namespace, key) ซ้ำให้แก้ value แทน แล้วเอา id กลับมา
  //   - เขียน vector ลง memory_vectors ด้วย rowid = id นั้น
  // แนวทาง: INSERT ... ON CONFLICT (namespace, key) DO UPDATE ... RETURNING id
  //          vec0 ไม่มี UPSERT ต้องลบ vector เดิมก่อน — rowid ส่งเป็น BigInt, vector เป็น Float32Array
  // 👉 เขียนโค้ดตรงนี้ (async put(namespace: string[], key: string, value: MemoryValue))

  // ---------- ข้อ 2: search — ค้นด้วยความหมายใน namespace เดียว ----------
  // embed คำถามแล้วหา memory ที่ใกล้ที่สุด k ตัว เฉพาะ namespace ที่ระบุ คืนเป็น MemoryItem[]
  // แนวทาง: WHERE v.embedding MATCH ? AND k = ? AND v.namespace = ? แล้ว JOIN memories
  //          score = 1 - distance
  // 👉 เขียนโค้ดตรงนี้ (async search(namespace: string[], options: { query: string; limit?: number }): Promise<MemoryItem[]>)

  close() {
    this.db.close();
  }
}

// ---------- ข้อ 3: ทดลองใช้ store ----------
// เปิด data/memory.db (สร้างโฟลเดอร์ data ถ้ายังไม่มี) แล้ว:
//   - put memory 3 รายการให้ ["sqlite-user-1", "memories"] (อาหาร, เครื่องดื่ม, การทำงาน)
//   - put memory เรื่องอาหารของ ["sqlite-user-2", "memories"] ซึ่งต้องไม่โผล่ในผลของ user-1
//   - search "ผู้ใช้ชอบอาหารอะไร" limit 2 พิมพ์ key, value, score
//   - put "pref-drink" ซ้ำด้วยข้อความใหม่ แล้ว search อีกครั้งให้เห็นค่าที่แก้แล้ว
//   - ปิด store
// แนวทาง: put key เดิมซ้ำ = แก้ไข ไม่เพิ่มแถวใหม่
// 👉 เขียนโค้ดตรงนี้
