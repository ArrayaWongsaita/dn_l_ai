import { HumanMessage } from "@langchain/core/messages";
import {
  createAgent,
  modelFallbackMiddleware,
  tool,
  toolErrorMiddleware,
} from "langchain";
import * as z from "zod";
import { createLlm, llm } from "../../configs/langchain.config.js";

/**
 * Lesson 88: Tool error + model fallback
 *
 * 1) toolErrorMiddleware → เปลี่ยน exception ของ tool เป็น error ToolMessage
 *    ให้โมเดลอ่านและตอบผู้ใช้ได้ ไม่ทำให้ทั้ง run พัง
 * 2) modelFallbackMiddleware → ถ้าโมเดลหลักล้มเหลว ให้ลองโมเดลสำรอง
 */

const brokenTool = tool(
  async () => {
    throw new Error("upstream 503");
  },
  {
    name: "broken_lookup",
    description: "ค้นหาข้อมูลจากระบบที่กำลังล่ม",
    schema: z.object({ query: z.string() }),
  },
);

// ---------- ข้อ 1: toolErrorMiddleware ----------
// log error จริงฝั่ง server ด้วย console.error แต่ส่งให้โมเดลแค่ข้อความกลาง ๆ
// ว่า tool <ชื่อ> ใช้งานไม่ได้ชั่วคราว (ไม่ส่ง error message ดิบ เพราะอาจมีข้อมูลภายใน)
// แนวทาง: toolErrorMiddleware({ onError: (error, request) => string }) — ชื่อ tool อยู่ใน request.toolCall.name
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: run ไม่พังเมื่อ tool ล่ม ----------
// สร้าง agent (brokenTool + middleware ข้อ 1) ขอ "ช่วยค้นหา hello ให้หน่อย" แล้วพิมพ์คำตอบ
// แนวทาง: โมเดลได้ error ToolMessage แล้วตอบผู้ใช้เองได้
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: model fallback ----------
// สร้างโมเดลหลักที่ใช้ไม่ได้ (model: "definitely-not-a-real-model") และให้ fallback ไปที่ llm
// invoke "สวัสดี ตอบสั้น ๆ" พิมพ์ผล ถ้ายัง error ให้พิมพ์ข้อความ error (fallback ต้องมีโมเดลสำรองที่ใช้ได้จริง)
// แนวทาง: createLlm({ model }) และ modelFallbackMiddleware(llm)
// 👉 เขียนโค้ดตรงนี้
