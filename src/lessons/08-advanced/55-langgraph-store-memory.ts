import { InMemoryStore } from "@langchain/langgraph";

/**
 * Lesson 55: InMemoryStore — long-term memory ข้าม thread
 *
 * checkpointer เก็บ state ของแต่ละ thread
 * store เก็บ key-value ข้าม thread (เช่น user preference)
 *
 * namespace = path ของข้อมูล เช่น ["user-1", "memories"]
 */

// ---------- ข้อ 1: เก็บ memory ลง store ----------
// สร้าง InMemoryStore แล้วเก็บ preference 2 รายการใน namespace ["user-1", "memories"]:
//   "pref-food" → { food: "พิซซ่า" }, "pref-drink" → { drink: "กาแฟ" }
// แนวทาง: store.put(namespace, key, value)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: อ่านกลับ ----------
// ค้นทุกรายการใน namespace เดิม (ไม่เกิน 10) แล้วพิมพ์
// แนวทาง: store.search(namespace, { limit })
// 👉 เขียนโค้ดตรงนี้
