import { HumanMessage } from "@langchain/core/messages";
import { createAgent, tool, toolRetryMiddleware } from "langchain";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 27: toolRetryMiddleware
 *
 * tool ที่เรียก external API อาจล้มเหลวชั่วคราว
 * middleware นี้ retry ให้อัตโนมัติด้วย exponential backoff
 *
 * ตัวอย่างนี้ tool จะ fail 2 ครั้งแรก แล้วสำเร็จครั้งที่ 3
 */

let attempts = 0;

const flakyTool = tool(
  async ({ query }) => {
    attempts += 1;

    if (attempts < 3) {
      throw new Error(`network error (attempt ${attempts})`);
    }

    return { query, data: "ผลการค้นหาตัวอย่าง" };
  },
  {
    name: "flaky_lookup",
    description: "ค้นหาข้อมูลจากระบบที่บางครั้งล้มเหลวชั่วคราว",
    schema: z.object({ query: z.string() }),
  },
);

// ---------- ข้อ 1: ตั้งค่า toolRetryMiddleware ----------
// ให้ retry ได้สูงสุด 3 ครั้ง เริ่มรอ 50ms และปิด jitter (ให้ผลซ้ำได้)
// แนวทาง: toolRetryMiddleware({ maxRetries, initialDelayMs, jitter })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: agent ที่ใช้ flakyTool + retry ----------
// สร้าง agent ที่มี flakyTool และ middleware ข้อ 1 แล้วขอ "ช่วยค้นหา hello ให้หน่อย"
// พิมพ์จำนวน attempts (ควรเป็น 3) และคำตอบสุดท้าย
// แนวทาง: option middleware: [...] ของ createAgent
// 👉 เขียนโค้ดตรงนี้
