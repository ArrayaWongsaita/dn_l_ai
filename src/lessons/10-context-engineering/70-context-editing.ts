import { HumanMessage } from "@langchain/core/messages";
import {
  ClearToolUsesEdit,
  contextEditingMiddleware,
  createAgent,
  tool,
} from "langchain";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 70: Context editing — ตัด tool result เก่า
 *
 * tool result ยาว ๆ กิน context มาก
 * contextEditingMiddleware จะแทนที่ tool result เก่าด้วย placeholder
 * เมื่อ token เกิน trigger ที่กำหนด
 */

const longSearchTool = tool(
  async ({ query }) => {
    const text = `ผลการค้นหา "${query}": ${"ข้อมูลยาว ๆ ที่ไม่จำเป็นต้องเก็บทั้งหมด ".repeat(40)}`;
    return text;
  },
  {
    name: "long_search",
    description: "ค้นหาข้อมูลยาว ๆ",
    schema: z.object({ query: z.string() }),
  },
);

// ---------- ข้อ 1: ตั้งค่า context editing ----------
// ให้ล้าง tool result เก่าเมื่อเกิน 100 tokens เก็บไว้แค่ 1 ข้อความล่าสุด แทนที่ด้วย "[cleared]"
// แนวทาง: contextEditingMiddleware({ edits: [new ClearToolUsesEdit({ trigger, keep, placeholder })] })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ดูว่า tool result ไหนถูกล้าง ----------
// สร้าง agent (longSearchTool + middleware ข้อ 1) ส่ง 2 ข้อความ:
//   "ช่วยค้นหาเรื่อง context engineering ให้หน่อย" และ "แล้วสรุปสั้น ๆ ว่าควรทำอย่างไร"
// พิมพ์จำนวน tool message และแต่ละตัวว่าเป็น "[cleared]" หรือข้อความ 80 ตัวแรก + ความยาว แล้วพิมพ์คำตอบ
// แนวทาง: กรองด้วย message.type === "tool"
// 👉 เขียนโค้ดตรงนี้
