import { randomUUID } from "node:crypto";
import { HumanMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";
import { env } from "../../configs/env.config.js";

/**
 * Lesson 81: Observability — structured logs + metrics
 *
 * production ต้องรู้ว่าแต่ละ call ใช้เวลา/โทเคนเท่าไร
 * เริ่มจาก structured log + trace id แล้วสรุปเป็น metrics
 */

const traceId = randomUUID();

const metrics = {
  calls: 0,
  inputTokens: 0,
  outputTokens: 0,
  totalLatencyMs: 0,
};

// ---------- ข้อ 1: loggedInvoke ----------
// เขียน async function loggedInvoke(message: string) ที่เรียกโมเดล แล้ว:
//   - จับเวลา latency (ms)
//   - สะสมค่าใน metrics (calls, input/output tokens, latency)
//   - พิมพ์ structured log เป็น JSON: trace_id, timestamp, event "llm_call", model, latency_ms,
//     input/output/total tokens (ไม่มีให้เป็น null), prompt_preview (60 ตัวแรก)
//   - คืน response
// แนวทาง: performance.now() ก่อน/หลัง invoke — token อยู่ใน response.usage_metadata
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: เรียก 2 ครั้งแล้วสรุป metrics ----------
// เรียก loggedInvoke 2 คำถาม พิมพ์คำตอบทั้งสอง แล้วพิมพ์ metrics เป็น JSON:
// trace_id, calls, input_tokens, output_tokens, avg_latency_ms
// แนวทาง: avg = totalLatencyMs / calls (ปัดเป็นจำนวนเต็ม)
// 👉 เขียนโค้ดตรงนี้
