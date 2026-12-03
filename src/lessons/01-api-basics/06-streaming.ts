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

async function streamChat(
  prompt: string,
  signal?: AbortSignal,
): Promise<string> {
  const response = await llmClient.post(
    "/chat/completions",
    {
      model: env.LLM_MODEL,
      messages: [
        { role: "system", content: "ตอบสั้น ๆ" },
        { role: "user", content: prompt },
      ],
      stream: true,
      stream_options: { include_usage: true }, // ขอ usage ใน chunk สุดท้ายด้วย
      temperature: 0,
    },
    {
      responseType: "stream", // สำคัญ: ให้ axios คืน Readable stream ไม่ใช่ JSON
      signal,
    },
  );

  // readline ช่วยรวม fragment ที่ตัดกลางบรรทัดให้เป็น line ที่สมบูรณ์
  const lines = readline.createInterface({ input: response.data });
  let answer = "";

  for await (const line of lines) {
    if (!line.startsWith("data:")) continue;

    const payload = line.slice("data:".length).trim();
    if (payload === "[DONE]") break;

    const chunk: StreamChunk = JSON.parse(payload);
    const delta = chunk.choices?.[0]?.delta?.content;

    if (delta) {
      process.stdout.write(delta);
      answer += delta;
    }

    if (chunk.usage) {
      console.log("\n\nusage:", chunk.usage);
    }
  }

  return answer;
}

// ---------- 1) streaming แบบปกติ ----------
console.log("--- streaming ---");
const answer = await streamChat("เล่าเรื่องตลกสั้น ๆ 1 เรื่อง");
console.log(`\n\nรวม ${answer.length} ตัวอักษร`);

// ---------- 2) ยกเลิกกลางทางด้วย AbortController ----------
// ใช้เมื่อผู้ใช้กดปุ่ม stop — ไม่ต้องรอโมเดลตอบจบ
console.log("\n--- abort หลัง 3 วินาที ---");
const controller = new AbortController();
setTimeout(() => controller.abort(), 3000);

try {
  await streamChat(
    "เขียนเรื่องยาว ๆ เกี่ยวกับทะเล 10 ประโยค",
    controller.signal,
  );
} catch (error) {
  if (
    axios.isCancel(error) ||
    (error instanceof Error && error.name === "AbortError")
  ) {
    console.log("\n[aborted] ยกเลิกคำตอบกลางทางแล้ว (ไม่ต้องรอจนจบ)");
  } else {
    throw error;
  }
}
