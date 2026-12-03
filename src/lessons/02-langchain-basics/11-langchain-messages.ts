import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { BaseMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 11: Messages & history
 *
 * เทียบกับ lesson 02 (role ใน axios):
 * - role "system"    → SystemMessage
 * - role "user"      → HumanMessage
 * - role "assistant" → AIMessage
 *
 * โมเดลไม่มีความจำระหว่าง request เหมือนเดิม
 * ต้องเก็บ history แล้วส่งไปทุกครั้ง
 */

// ---------- ข้อ 1: history ด้วย Message classes ----------
// เริ่ม history ด้วย SystemMessage "คุณเป็นครูสอนภาษาไทย ตอบสั้น ๆ" + HumanMessage "ฉันชื่อนนท์"
// เรียกโมเดลรอบแรก แล้วถามต่อว่า "ฉันชื่ออะไร" ให้โมเดลตอบชื่อถูก
// แนวทาง: เก็บคำตอบรอบแรกกลับเป็น AIMessage ก่อน push คำถามใหม่
// 👉 เขียนโค้ดตรงนี้
