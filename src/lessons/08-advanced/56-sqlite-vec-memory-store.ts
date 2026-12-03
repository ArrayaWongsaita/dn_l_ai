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

  /** เพิ่มหรือแก้ memory แล้ว embed ข้อความใหม่ */
  async put(namespace: string[], key: string, value: MemoryValue) {
    const [vector] = await embed([JSON.stringify(value)]);
    const ns = this.ns(namespace);

    this.db.transaction(() => {
      const { id } = this.db
        .prepare(
          `INSERT INTO memories (namespace, key, value) VALUES (?, ?, ?)
           ON CONFLICT (namespace, key) DO UPDATE SET value = excluded.value
           RETURNING id`,
        )
        .get(ns, key, JSON.stringify(value)) as { id: number };

      // vec0 ไม่มี UPSERT → ลบ vector เดิม (ถ้ามี) แล้ว insert ใหม่
      this.db.prepare("DELETE FROM memory_vectors WHERE rowid = ?").run(BigInt(id));
      this.db
        .prepare("INSERT INTO memory_vectors (rowid, embedding, namespace) VALUES (?, ?, ?)")
        .run(BigInt(id), new Float32Array(vector!), ns);
    })();
  }

  /** ค้นด้วยความหมาย เฉพาะใน namespace ที่ระบุ */
  async search(
    namespace: string[],
    options: { query: string; limit?: number },
  ): Promise<MemoryItem[]> {
    const [queryVector] = await embed([options.query]);

    const rows = this.db
      .prepare(
        `SELECT m.key, m.value, v.distance
         FROM memory_vectors v
         JOIN memories m ON m.id = v.rowid
         WHERE v.embedding MATCH ?
           AND k = ?
           AND v.namespace = ?
         ORDER BY v.distance`,
      )
      .all(
        new Float32Array(queryVector!),
        options.limit ?? 10,
        this.ns(namespace),
      ) as Array<{ key: string; value: string; distance: number }>;

    return rows.map((row) => ({
      namespace,
      key: row.key,
      value: JSON.parse(row.value) as MemoryValue,
      score: 1 - row.distance,
    }));
  }

  close() {
    this.db.close();
  }
}

// ---------- demo ----------
fs.mkdirSync("data", { recursive: true });
const store = new SqliteMemoryStore("data/memory.db");

const namespace = ["sqlite-user-1", "memories"];

await store.put(namespace, "pref-food", {
  memory: "ผู้ใช้ชอบกินพิซซ่าและพาสต้า",
});
await store.put(namespace, "pref-drink", {
  memory: "ผู้ใช้ชอบดื่มกาแฟดำ",
});
await store.put(namespace, "pref-work", {
  memory: "ผู้ใช้ทำงานจากบ้าน 2 วันต่อสัปดาห์",
});

// memory ของ user อื่น — ต้องไม่โผล่ในผลค้นหาของ sqlite-user-1
await store.put(["sqlite-user-2", "memories"], "pref-food", {
  memory: "ผู้ใช้ชอบกินซูชิ",
});

const items = await store.search(namespace, {
  query: "ผู้ใช้ชอบอาหารอะไร",
  limit: 2,
});

console.log("semantic search (sqlite-user-1):");
for (const item of items) {
  console.log("-", item.key, item.value, "| score:", item.score.toFixed(4));
}

// put key เดิมซ้ำ = แก้ไข (ไม่เพิ่มแถวใหม่)
await store.put(namespace, "pref-drink", {
  memory: "ผู้ใช้เลิกกาแฟแล้ว หันมาดื่มชาเขียว",
});

const updated = await store.search(namespace, {
  query: "ผู้ใช้ชอบดื่มอะไร",
  limit: 1,
});
console.log("\nหลังแก้ pref-drink:", updated[0]?.value);

store.close();
