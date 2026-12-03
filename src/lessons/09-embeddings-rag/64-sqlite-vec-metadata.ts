import Database from "better-sqlite3";
import * as sqliteVec from "sqlite-vec";
import { embed } from "../../services/embedding.service.js";

/**
 * Lesson 64: sqlite-vec — metadata filtering
 *
 * metadata columns (source/category) ใช้ใน WHERE ของ KNN query ได้
 * ต่างจาก auxiliary columns (+text) ที่ใช้ได้แค่ใน SELECT
 *
 * เหมาะกับ: ค้นเฉพาะเอกสารของ user คนหนึ่ง, เฉพาะหมวดหมู่, เฉพาะเดือน
 */

const docs = [
  { text: "ลาพักร้อน 10 วันต่อปี", source: "hr", category: "leave" },
  { text: "ลาป่วยต้องแจ้งหัวหน้า", source: "hr", category: "leave" },
  { text: "เบิกค่าเดินทางภายใน 30 วัน", source: "finance", category: "expense" },
  { text: "ประกันสุขภาพเริ่มหลังผ่านทดลองงาน", source: "hr", category: "benefit" },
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

// ---------- ข้อ 1: insert พร้อม metadata ----------
// embed ข้อความของ docs แล้ว insert ลง vec_chunks พร้อม source และ category ของแต่ละรายการ
// แนวทาง: เหมือน lesson 63 แต่ source/category มาจาก doc
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: KNN + กรองด้วย metadata ----------
// ค้น "ลาพักร้อนได้กี่วัน" k = 3 เฉพาะ category "leave" แล้วพิมพ์ distance, source, text และปิด DB
// แนวทาง: metadata column ใช้ใน WHERE ของ KNN ได้ (ต่างจาก +text) — ส่งค่า category เป็น parameter
//          (กลุ่มใหญ่ ๆ เช่น user_id ใช้ partition key แทนได้)
// 👉 เขียนโค้ดตรงนี้
