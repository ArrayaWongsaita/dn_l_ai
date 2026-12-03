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

const vectors = await embed(docs);

const insert = db.prepare(
  "INSERT INTO vec_chunks(rowid, embedding, source, category, text) VALUES (?, ?, ?, ?, ?)",
);

const insertAll = db.transaction(() => {
  docs.forEach((text, index) => {
    insert.run(
      BigInt(index + 1),
      new Float32Array(vectors[index]!),
      "demo",
      "general",
      text,
    );
  });
});

insertAll();
console.log("inserted:", docs.length);

const question = "ชอบอาหารอะไร";
const [queryVector] = await embed([question]);

const rows = db
  .prepare(
    `
    SELECT rowid, text, distance
    FROM vec_chunks
    WHERE embedding MATCH ?
      AND k = 3
    ORDER BY distance
  `,
  )
  .all(new Float32Array(queryVector!)) as Array<{
  rowid: number;
  text: string;
  distance: number;
}>;

console.log("\nquery:", question);
for (const row of rows) {
  console.log(row.distance.toFixed(4), row.text);
}

db.close();
