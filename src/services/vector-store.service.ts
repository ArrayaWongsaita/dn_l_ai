import fs from "node:fs";
import Database from "better-sqlite3";
import * as sqliteVec from "sqlite-vec";

/**
 * Vector store service (sqlite-vec)
 *
 * แยก connection จาก Prisma:
 * - Prisma ดูแล prisma/dev.db (Expense)
 * - sqlite-vec ดูแล data/vectors.db (chunks + embeddings)
 */
const DB_PATH = "data/vectors.db";

export function openVectorDb(): Database.Database {
  fs.mkdirSync("data", { recursive: true });

  const db = new Database(DB_PATH);
  sqliteVec.load(db);

  db.exec(`
    CREATE VIRTUAL TABLE IF NOT EXISTS vec_chunks USING vec0(
      embedding float[1024],
      source text,
      category text,
      +text text
    );
  `);

  return db;
}

export type VectorChunk = {
  id: number;
  text: string;
  source: string;
  category: string;
  vector: number[];
};

export function replaceChunks(
  db: Database.Database,
  chunks: VectorChunk[],
) {
  db.exec("DELETE FROM vec_chunks");

  const insert = db.prepare(
    "INSERT INTO vec_chunks(rowid, embedding, source, category, text) VALUES (?, ?, ?, ?, ?)",
  );

  const insertAll = db.transaction((items: VectorChunk[]) => {
    for (const item of items) {
      insert.run(
        BigInt(item.id),
        new Float32Array(item.vector),
        item.source,
        item.category,
        item.text,
      );
    }
  });

  insertAll(chunks);
}

export type VectorMatch = {
  rowid: number;
  text: string;
  source: string;
  category: string;
  distance: number;
};

export function searchChunks(
  db: Database.Database,
  queryVector: number[],
  k = 3,
  category?: string,
): VectorMatch[] {
  const sql = `
    SELECT rowid, text, source, category, distance
    FROM vec_chunks
    WHERE embedding MATCH ?
      AND k = ?
      ${category ? "AND category = ?" : ""}
    ORDER BY distance
  `;

  const params = [new Float32Array(queryVector), k, ...(category ? [category] : [])];

  return db.prepare(sql).all(...params) as VectorMatch[];
}
