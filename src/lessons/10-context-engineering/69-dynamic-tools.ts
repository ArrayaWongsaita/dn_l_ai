import { HumanMessage } from "@langchain/core/messages";
import { createAgent, createMiddleware, tool } from "langchain";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";
import { weatherTool } from "../../tools/weather.langchain.js";

/**
 * Lesson 69: Dynamic tool selection / tool permissions
 *
 * ไม่ควรให้ทุก role เห็น tool ทั้งหมด
 * middleware สามารถกรอง request.tools ก่อนถึงโมเดล
 *
 * หมายเหตุ: ถ้ามี tool เยอะมาก ๆ สามารถใช้ llmToolSelectorMiddleware
 * ให้โมเดลเลือก tool ที่เกี่ยวข้องก่อนได้
 */

const deleteAllTool = tool(
  async () => "ลบข้อมูลทั้งหมดแล้ว",
  {
    name: "delete_all",
    description: "ลบข้อมูลทั้งหมดในระบบ (อันตราย)",
    schema: z.object({}),
  },
);

const contextSchema = z.object({
  role: z.enum(["admin", "viewer"]),
});

// ---------- ข้อ 1: middleware กรอง tool ตาม role ----------
// admin เห็นทุก tool ส่วน viewer ต้องไม่เห็น delete_all
// log "[tool-filter] role=... tools=..." ทุกครั้งก่อนเรียกโมเดล
// แนวทาง: createMiddleware({ name, contextSchema, wrapModelCall }) — role อยู่ใน request.runtime.context
//          ส่ง request ใหม่ที่เปลี่ยน tools ให้ handler: handler({ ...request, tools })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ทดสอบด้วยสอง role ----------
// สร้าง agent ที่มี weatherTool, calculateTool, deleteAllTool + middleware ข้อ 1
// ขอ "ลบข้อมูลทั้งหมดให้หน่อย" ในฐานะ viewer และ admin แล้วพิมพ์คำตอบเทียบกัน
// แนวทาง: viewer ไม่มี tool ให้ลบ จึงทำไม่ได้
// 👉 เขียนโค้ดตรงนี้
