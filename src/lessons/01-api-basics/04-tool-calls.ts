import { llmClient } from "../../configs/axios.config.js";
import { env } from "../../configs/env.config.js";
import { weatherArgsSchema, weatherTool } from "../../tools/weather.tool.js";

/**
 * Lesson 04: Tools (function calling) — ดูว่าโมเดล "ขอเรียก tool" อย่างไร
 *
 * ไอเดียสำคัญ:
 * - เราไม่ได้ส่งโค้ดของฟังก์ชันให้โมเดล
 * - เราให้แค่ "ชื่อ + คำอธิบาย + JSON Schema ของ arguments"
 * - โมเดลตอบกลับมาเป็น tool_calls = ความตั้งใจว่าจะเรียกฟังก์ชันอะไร ด้วย argument อะไร
 * - lesson นี้ยังไม่รันฟังก์ชันจริง (lesson 05 ค่อยรัน แล้วส่งผลกลับด้วย role "tool")
 */

// ---------- 1) tool ถูกแยกไว้ที่ src/tools/weather.tool.ts ----------
// ข้างในมี zod schema ของ arguments + object ที่ส่งให้โมเดล
// (โมเดลเห็นแค่ชื่อ + description + schema ไม่เห็น implementation)

// ---------- 2) ส่ง tools ไปกับ request ----------
const response = await llmClient.post("/chat/completions", {
  model: env.LLM_MODEL,
  messages: [
    { role: "system", content: "คุณเป็นผู้ช่วยที่ตอบสั้น ๆ และใช้ tool เมื่อจำเป็น" },
    { role: "user", content: "วันนี้อากาศที่กรุงเทพฯ เป็นยังไง" },
  ],
  tools: [weatherTool],
  tool_choice: "auto", // ให้โมเดลตัดสินใจเองว่าจะเรียก tool หรือตอบเอง
  temperature: 0,
});

const choice = response.data.choices[0];
const message = choice.message;

console.log("finish_reason:", choice.finish_reason);
// content จะเป็น null (หรือ "") เพราะโมเดลเลือกจะเรียก tool แทนการตอบ
console.dir(
  { role: message.role, content: message.content, tool_calls: message.tool_calls },
  { depth: null },
);

// ---------- 3) อ่าน tool_calls ที่โมเดลตอบมา ----------
// หมายเหตุ: arguments มาเป็น "string" ของ JSON ไม่ใช่ object
const toolCall = message.tool_calls?.[0];

if (!toolCall) {
  console.log("โมเดลตอบเองโดยไม่ใช้ tool:", message.content);
} else {
  console.log("tool ที่โมเดลอยากเรียก:", toolCall.function.name);
  console.log("tool_call_id:", toolCall.id);
  console.log("arguments (raw string):", toolCall.function.arguments);

  const args = weatherArgsSchema.parse(JSON.parse(toolCall.function.arguments));
  console.log("arguments (หลัง parse):", args);

  // 04 จบตรงนี้ — เรายังไม่ได้เรียก get_weather จริง
  // 05 จะเอา toolCall นี้ไปสั่งงาน แล้วส่งผลกลับด้วย role "tool" + tool_call_id
}

// ---------- 4) tool_choice: "auto" = โมเดลเลือกเอง ----------
// คำถามที่ไม่เกี่ยวกับ weather โมเดลจะตอบเองโดยไม่เรียก tool
const plain = await llmClient.post("/chat/completions", {
  model: env.LLM_MODEL,
  messages: [{ role: "user", content: "2 + 2 เท่ากับเท่าไร" }],
  tools: [weatherTool],
  tool_choice: "auto",
  temperature: 0,
});

console.log("ไม่ใช้ tool:", plain.data.choices[0].message.content);
