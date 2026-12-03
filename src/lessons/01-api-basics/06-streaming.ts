import readline from "node:readline";
import axios from "axios";
import { llmClient } from "../../configs/axios.config.js";
import { env } from "../../configs/env.config.js";

/**
 * Lesson 06: Streaming (SSE)
 *
 * ปกติเราจะรอโมเดลตอบจนจบแล้วค่อยได้ JSON ก้อนเดียว
 * stream: true ทำให้ได้ข้อมูลไหลมาทีละ chunk ระหว่างที่โมเดลยังพิมพ์อยู่
 *
 * รูปแบบที่ได้ (Server-Sent Events):
 *   data: {"choices":[{"delta":{"content":"วัน"}}]}
 *   data: {"choices":[{"delta":{"content":"นี้"}}]}
 *   data: [DONE]
 *
 * จุดสำคัญ:
 * - delta.content เป็น "ข้อความที่เพิ่มเข้ามา" ไม่ใช่ข้อความเต็ม
 * - chunk อาจตัดกลางบรรทัดได้ → ใช้ readline ช่วย buffer ให้
 * - ต้องเช็ค [DONE] เพื่อหยุดอ่าน
 */

type StreamChunk = {
  choices?: Array<{
    delta?: { content?: string };
    finish_reason?: string | null;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  } | null;
};

// ---------- ข้อ 1: เขียน streamChat(prompt, signal?) ----------
// ส่ง request แบบ stream แล้วพิมพ์ข้อความทีละ delta ทันทีที่มาถึง (ไม่ขึ้นบรรทัดใหม่)
// เมื่อจบ คืนข้อความเต็ม และพิมพ์ usage จาก chunk สุดท้าย
// แนวทาง: body มี stream: true + stream_options: { include_usage: true },
//          config มี responseType: "stream" + signal — อ่านทีละบรรทัดด้วย readline.createInterface
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: streaming แบบปกติ ----------
// เรียก streamChat("เล่าเรื่องตลกสั้น ๆ 1 เรื่อง") แล้วพิมพ์ว่าได้กี่ตัวอักษร
// แนวทาง: ค่าที่ streamChat คืนคือข้อความที่ต่อ delta ครบแล้ว
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: ยกเลิกกลางทางด้วย AbortController ----------
// ขอเรื่องยาว ๆ แล้วยกเลิกหลัง 3 วินาที พิมพ์ "[aborted]" เมื่อถูกยกเลิก (error อื่นให้ throw ต่อ)
// แนวทาง: new AbortController() + setTimeout(() => controller.abort(), 3000) — แยก error ด้วย axios.isCancel
// 👉 เขียนโค้ดตรงนี้
