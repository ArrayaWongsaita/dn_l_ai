import { InMemoryStore } from "@langchain/langgraph";

/**
 * Lesson 55: InMemoryStore — long-term memory ข้าม thread
 *
 * checkpointer เก็บ state ของแต่ละ thread
 * store เก็บ key-value ข้าม thread (เช่น user preference)
 *
 * namespace = path ของข้อมูล เช่น ["user-1", "memories"]
 */

const store = new InMemoryStore();
const namespace = ["user-1", "memories"];

await store.put(namespace, "pref-food", { food: "พิซซ่า" });
await store.put(namespace, "pref-drink", { drink: "กาแฟ" });

const items = await store.search(namespace, { limit: 10 });

console.log("items:", items);

// thread ใหม่ที่ใช้ user-1 ก็ยังอ่าน memory ชุดนี้ได้
// (InMemoryStore หายเมื่อปิดโปรเซส — บท 56 ทำ store ถาวรด้วย sqlite-vec)
