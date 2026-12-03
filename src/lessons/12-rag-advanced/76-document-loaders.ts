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

// 1) load: อ่านทุกไฟล์ .md / .txt ในโฟลเดอร์
const files = fs
  .readdirSync(docsDir)
  .filter((name) => /\.(md|txt)$/.test(name))
  .sort();

// 2) chunk: แบ่งแต่ละไฟล์ แล้วให้ id ต่อเนื่องทั้งชุด (source = ชื่อไฟล์)
const allChunks = files
  .flatMap((name) =>
    chunkText(fs.readFileSync(path.join(docsDir, name), "utf8"), name),
  )
  .map((chunk, index) => ({ ...chunk, id: index + 1 }));

console.log("โหลดไฟล์:", files.length);
console.log("chunks ทั้งหมด:", allChunks.length);

for (const chunk of allChunks) {
  console.log(`\n[${chunk.id}] ${chunk.source}`);
  console.log(chunk.text);
}
