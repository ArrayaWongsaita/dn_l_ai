import Database from "better-sqlite3";
import * as sqliteVec from "sqlite-vec";
import { embed } from "../../services/embedding.service.js";

/**
 * Lesson 63: sqlite-vec — store & search
 *
 * ขั้นตอน:
 * 1. embed ข้อความ → vector
 * 2. insert vector ลง vec0 table
 * 3. embed คำถาม
 * 4. KNN query หา k รายการที่ใกล้ที่สุด
 */

const docs = [
  "ฉันชอบกินพิซซ่าและพาสต้า",
  "วันนี้ฝนตกหนักมาก",
  "แมวกำลังนอนหลับบนโซฟา",
  "ร้านอาหารอิตาเลียนเจ้านี้อร่อย",
];

const db = new Database("data/vectors.db");
sqliteVec.load(db);

db.exec(`
  DROP TABLE IF EXISTS vec_chunks;
  CREATE VIRTUAL TABLE vec_chunks USING vec0(
    embedding float[1024],
    source text,
    category text,
    +text text
  );
`);

// ---------- ข้อ 1: embed แล้ว insert ----------
// embed docs ทั้งหมด แล้ว insert ลง vec_chunks ใน transaction เดียว (source "demo", category "general")
// แนวทาง: rowid ต้องส่งเป็น BigInt และ embedding เป็น new Float32Array(vector)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: KNN search ----------
// embed คำถาม "ชอบอาหารอะไร" แล้วหา 3 รายการที่ใกล้ที่สุด พิมพ์ distance + text แล้วปิด DB
// แนวทาง: WHERE embedding MATCH ? AND k = 3 ORDER BY distance
// 👉 เขียนโค้ดตรงนี้
