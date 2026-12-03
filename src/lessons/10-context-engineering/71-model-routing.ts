import { HumanMessage } from "@langchain/core/messages";
import { createAgent, createMiddleware } from "langchain";
import z from "zod";
import { createLlm, llm } from "../../configs/langchain.config.js";

/**
 * Lesson 71: Model routing
 *
 * ไม่ใช่ทุกงานต้องใช้โมเดลเดียวกัน
 * - งานง่าย/สั้น → โมเดลเล็ก หรือ maxTokens ต่ำ
 * - งานยาก/ยาว → โมเดลใหญ่
 *
 * ตัวอย่างนี้ route ตาม context.tier
 * (ใน production อาจใช้ modelFallbackMiddleware เมื่อโมเดลหลักล่ม)
 */

// demo ใช้โมเดลเดียวกันแต่จำกัด maxTokens — ของจริงเปลี่ยน model เป็นตัวเล็กกว่า
const cheapModel = createLlm({ maxTokens: 200 });

const contextSchema = z.object({
  tier: z.enum(["budget", "premium"]),
});

// ---------- ข้อ 1: router middleware ----------
// tier "budget" ใช้ cheapModel, "premium" ใช้ llm และ log "[router] tier=... model=..."
// แนวทาง: wrapModelCall ส่ง handler({ ...request, model }) — tier อยู่ใน request.runtime.context
//          (ใน production อาจใช้ modelFallbackMiddleware เมื่อโมเดลหลักล่ม)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ทดสอบสอง tier ----------
// สร้าง agent (tools: [], contextSchema + router) ถาม "อธิบาย AI สั้น ๆ" ด้วยทั้งสอง tier แล้วพิมพ์เทียบกัน
// แนวทาง: { context: { tier } }
// 👉 เขียนโค้ดตรงนี้
