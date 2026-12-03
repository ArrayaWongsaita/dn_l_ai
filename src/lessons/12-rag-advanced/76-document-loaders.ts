import fs from "node:fs";
import path from "node:path";
import { chunkText } from "../../services/chunking.service.js";

/**
 * Lesson 76: Document loaders + chunking
 *
 * โหลดไฟล์ .md/.txt จาก data/docs แล้วแบ่งเป็น chunk
 * ในการใช้งานจริงอาจเพิ่ม PDF/CSV/HTML loader
 * (เช่น pdf-parse หรือ @langchain/classic document loaders)
 *
 * ทุก chunk ต้องมี metadata: source, id
 */

const docsDir = "data/docs"; // มีไฟล์นโยบาย .md ตัวอย่างอยู่แล้ว 3 ไฟล์

// ---------- ข้อ 1: load ----------
// อ่านชื่อไฟล์ .md และ .txt ทั้งหมดใน docsDir เรียงตามชื่อ
// แนวทาง: fs.readdirSync + filter ด้วย regex นามสกุลไฟล์
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: chunk ----------
// แบ่งทุกไฟล์เป็น chunk (source = ชื่อไฟล์) แล้วให้ id ต่อเนื่องทั้งชุด 1, 2, 3, ...
// พิมพ์จำนวนไฟล์, จำนวน chunk แล้วพิมพ์ id, source, text ของทุก chunk
// แนวทาง: flatMap ไฟล์ → chunkText(content, name) แล้ว map ใส่ id ใหม่ (chunkText นับ id ใหม่ทุกไฟล์)
// 👉 เขียนโค้ดตรงนี้
