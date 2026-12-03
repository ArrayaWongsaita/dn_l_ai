import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 15: Streaming ด้วย LangChain
 *
 * เทียบกับ lesson 06:
 * - 06 อ่าน SSE + แปลง JSON เอง
 * - 15 ใช้ llm.stream() ได้ async iterable ของ AIMessageChunk
 *
 * chunk.text คือข้อความส่วนที่เพิ่มเข้ามาในรอบนั้น
 */

const stream = await llm.stream("เล่าเรื่องตลกสั้น ๆ 1 เรื่อง");

let answer = "";

for await (const chunk of stream) {
  const text = chunk.text;
  if (!text) continue;

  process.stdout.write(text);
  answer += text;
}

console.log(`\n\nรวม ${answer.length} ตัวอักษร`);
