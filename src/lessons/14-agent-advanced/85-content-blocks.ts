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

// ---------- ข้อ 1: ดู content blocks ----------
// ถาม "ช่วยคำนวณ 17 * 23 แล้วอธิบายสั้น ๆ" แล้วพิมพ์ 3 อย่างเทียบกัน:
//   text, contentBlocks และ additional_kwargs
// แนวทาง: response.contentBlocks คือรูปแบบมาตรฐานที่ normalize แล้ว — พิมพ์ด้วย console.dir(..., { depth: null })
// 👉 เขียนโค้ดตรงนี้
