import { HumanMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 85: Standard content blocks
 *
 * LangChain v1 มี contentBlocks ที่ normalize เนื้อหาจากหลาย provider
 * (text / reasoning / tool call / citation) ให้เป็นรูปแบบเดียวกัน
 *
 * ใช้เมื่อต้องอ่าน reasoning หรือ metadata ของคำตอบแบบ provider-agnostic
 */

const response = await llm.invoke([
  new HumanMessage("ช่วยคำนวณ 17 * 23 แล้วอธิบายสั้น ๆ"),
]);

console.log("text:", response.text);
console.log("\ncontentBlocks:");
console.dir(response.contentBlocks, { depth: null });

console.log("\nadditional_kwargs:");
console.dir(response.additional_kwargs, { depth: null });
