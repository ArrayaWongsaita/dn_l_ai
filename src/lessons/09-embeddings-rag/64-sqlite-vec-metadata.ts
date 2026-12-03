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

const vectors = await embed(docs.map((doc) => doc.text));
const insert = db.prepare(
  "INSERT INTO vec_chunks(rowid, embedding, source, category, text) VALUES (?, ?, ?, ?, ?)",
);

db.transaction(() => {
  docs.forEach((doc, index) => {
    insert.run(
      BigInt(index + 1),
      new Float32Array(vectors[index]!),
      doc.source,
      doc.category,
      doc.text,
    );
  });
})();

const question = "ลาพักร้อนได้กี่วัน";
const [queryVector] = await embed([question]);

const rows = db
  .prepare(
    `
    SELECT rowid, text, source, category, distance
    FROM vec_chunks
    WHERE embedding MATCH ?
      AND k = 3
      AND category = ?
    ORDER BY distance
  `,
  )
  .all(new Float32Array(queryVector!), "leave") as Array<{
  rowid: number;
  text: string;
  source: string;
  category: string;
  distance: number;
}>;

console.log("query:", question);
console.log("filter: category = leave\n");

for (const row of rows) {
  console.log(`${row.distance.toFixed(4)} [${row.source}] ${row.text}`);
}

// ถ้าต้องการแบ่งกลุ่มใหญ่ ๆ ให้ใช้ partition key เช่น user_id
// CREATE VIRTUAL TABLE ... USING vec0(user_id integer partition key, ...)

db.close();
