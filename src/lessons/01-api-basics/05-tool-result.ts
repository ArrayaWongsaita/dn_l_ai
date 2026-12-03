import { llmClient } from "../../configs/axios.config.js";
import { env } from "../../configs/env.config.js";
import { weatherArgsSchema, weatherTool } from "../../tools/weather.tool.js";
import { getWeather } from "../../services/weather.service.js";

/**
 * Lesson 05: Tool result — รัน tool จริง แล้วส่งผลกลับให้โมเดล
 *
 * flow ทั้งหมด:
 *   user → assistant (tool_calls) → tool (ผลลัพธ์) → assistant (คำตอบสุดท้าย)
 *
 * สิ่งที่ต่างจาก lesson 04:
 * - 04 แค่ดูว่าโมเดล "ขอเรียก" tool อะไร
 * - 05 ลงมือเรียกฟังก์ชันจริง แล้วส่งผลกลับด้วย role "tool"
 *
 * กฎสำคัญ:
 * - assistant message ที่มี tool_calls ต้องเก็บลง history "ทั้งก้อน"
 * - tool message ต้องมี tool_call_id ตรงกับของ assistant
 * - content ของ tool message ต้องเป็น string (มักใช้ JSON.stringify)
 */

type ChatMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: unknown[];
  tool_call_id?: string;
};

async function chat(messages: ChatMessage[]) {
  const response = await llmClient.post("/chat/completions", {
    model: env.LLM_MODEL,
    messages,
    tools: [weatherTool],
    tool_choice: "auto",
    temperature: 0,
  });

  return response.data.choices[0];
}

const messages: ChatMessage[] = [
  { role: "system", content: "คุณเป็นผู้ช่วยที่ตอบสั้น ๆ และใช้ tool เมื่อจำเป็น" },
  { role: "user", content: "วันนี้อากาศที่กรุงเทพฯ เป็นยังไง" },
];

const MAX_ROUNDS = 5; // กัน loop ไม่จบ ถ้าโมเดลเรียก tool ซ้ำไม่หยุด

// ---------- ข้อ 1: tool loop ----------
// วนไม่เกิน MAX_ROUNDS รอบ: เรียก chat → เก็บคำตอบลง messages
//   - ถ้าไม่มี tool_calls = ได้คำตอบสุดท้าย พิมพ์แล้วจบ
//   - ถ้ามี ให้รัน getWeather จริงทีละ tool call แล้ว push ผลกลับเป็น role "tool"
//   - tool ที่ไม่รู้จัก ให้ส่ง { error } กลับไปแทน
// แนวทาง: เช็คจาก message.tool_calls โดยตรง (บาง provider ส่ง finish_reason = "stop" มาทั้งที่มี tool_calls)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ดู history ----------
// พิมพ์ทุก message ใน history: role, tool_call_id (ถ้ามี) และ content
// แนวทาง: assistant ที่เรียก tool มี content เป็น null
// 👉 เขียนโค้ดตรงนี้
