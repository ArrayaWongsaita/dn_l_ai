import fs from "node:fs";
import Database from "better-sqlite3";
import * as sqliteVec from "sqlite-vec";

/**
 * Lesson 62: sqlite-vec setup
 *
 * sqlite-vec = SQLite extension สำหรับเก็บ vector + KNN search
 *
 * หมายเหตุสำคัญ:
 * - Prisma ไม่จัดการ virtual table → ใช้ better-sqlite3 แยกไฟล์
 * - ไฟล์ DB ของ vector: data/vectors.db
 * - ไฟล์ DB ของ Expense (Prisma): prisma/dev.db
 */

fs.mkdirSync("data", { recursive: true });

const db = new Database("data/vectors.db");
sqliteVec.load(db);

const { sqlite_version, vec_version } = db
  .prepare(
    "SELECT sqlite_version() AS sqlite_version, vec_version() AS vec_version",
  )
  .get() as { sqlite_version: string; vec_version: string };

console.log("sqlite:", sqlite_version);
console.log("sqlite-vec:", vec_version);

// สร้าง vec0 table
// - embedding: vector 1024 มิติ (ตรงกับ mistral-embed)
// - source/category: metadata ที่ใช้กรองใน WHERE ได้
// - +text: auxiliary column เก็บข้อความเต็ม (ใช้ใน SELECT)
db.exec(`
  DROP TABLE IF EXISTS vec_chunks;
  CREATE VIRTUAL TABLE vec_chunks USING vec0(
    embedding float[1024],
    source text,
    category text,
    +text text
  );
`);

console.log("\nสร้างตาราง vec_chunks แล้ว");
console.log(db.pragma("table_info(vec_chunks)"));

db.close();
