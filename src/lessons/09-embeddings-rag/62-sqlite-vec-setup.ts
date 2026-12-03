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

// ---------- ข้อ 1: เปิด DB + โหลด extension ----------
// สร้างโฟลเดอร์ data (ถ้ายังไม่มี) เปิด data/vectors.db โหลด sqlite-vec
// แล้วพิมพ์เวอร์ชันของ sqlite และ sqlite-vec
// แนวทาง: sqliteVec.load(db) และ SELECT sqlite_version(), vec_version()
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: สร้าง vec0 table ----------
// สร้างตาราง vec_chunks ใหม่ (ลบของเดิมทิ้ง) มีคอลัมน์:
//   - embedding: vector 1024 มิติ (ตรงกับ mistral-embed)
//   - source, category: metadata ที่ใช้กรองใน WHERE ได้
//   - text: auxiliary column เก็บข้อความเต็ม (ใช้ใน SELECT ได้ แต่กรองไม่ได้)
// แล้วพิมพ์ table_info และปิด DB
// แนวทาง: CREATE VIRTUAL TABLE ... USING vec0(embedding float[1024], ..., +text text)
// 👉 เขียนโค้ดตรงนี้
