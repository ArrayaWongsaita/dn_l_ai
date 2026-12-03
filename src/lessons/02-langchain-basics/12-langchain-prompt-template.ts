import { ChatPromptTemplate } from "@langchain/core/prompts";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 12: แม่แบบคำสั่งด้วย ChatPromptTemplate.fromMessages
 *
 * เทียบกับ lesson 11:
 * - 11 สร้าง SystemMessage/HumanMessage ตรง ๆ
 * - 12 ใช้ template + ตัวแปร {placeholder} แล้วให้ LangChain สร้าง message ให้
 *
 * ข้อดี: เปลี่ยน role/topic ได้โดยไม่ต้องเขียน message ใหม่
 */

const prompt = ChatPromptTemplate.fromMessages([
  ["system", "คุณเป็น {role} ตอบสั้น ๆ"],
  ["human", "อธิบาย {topic} ให้เข้าใจง่าย ๆ"],
]);

// ---------- 1) ดูข้อความจริงที่ template สร้าง ----------
const messages = await prompt.formatMessages({
  role: "ครูประถม",
  topic: "แรงโน้มถ่วง",
});

console.dir(messages, { depth: null });

// ---------- 2) ต่อ template เข้ากับโมเดลเป็น chain ----------
const chain = prompt.pipe(llm);

const response = await chain.invoke({
  role: "ครูประถม",
  topic: "แรงโน้มถ่วง",
});

console.log("\nAI:", response.text);
