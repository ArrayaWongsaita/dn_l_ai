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

for (let round = 1; round <= MAX_ROUNDS; round++) {
  console.log(`\n--- round ${round} ---`);

  const choice = await chat(messages);
  const message = choice.message;

  // เก็บคำตอบของโมเดลลง history ทุกครั้ง (สำคัญ: ต้องเก็บ tool_calls มาด้วย)
  messages.push(message);

  // ถ้าโมเดลไม่ได้ขอเรียก tool แปลว่าจบแล้ว ได้คำตอบสุดท้าย
  // เช็คจาก tool_calls โดยตรง เพราะ provider แบบ OpenAI-compatible บางเจ้า
  // ส่ง finish_reason = "stop" มาทั้งที่มี tool_calls
  if (!message.tool_calls?.length) {
    console.log("คำตอบสุดท้าย:", message.content);
    break;
  }

  // โมเดลอาจขอเรียกหลาย tool พร้อมกันในรอบเดียว
  for (const toolCall of message.tool_calls ?? []) {
    const name = toolCall.function.name;

    if (name !== "get_weather") {
      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: JSON.stringify({ error: `ไม่รู้จัก tool: ${name}` }),
      });
      continue;
    }

    // arguments มาเป็น string ของ JSON → parse แล้ว validate ด้วย zod อีกชั้น
    const args = weatherArgsSchema.parse(JSON.parse(toolCall.function.arguments));

    // ลงมือรันฟังก์ชันจริง
    const result = await getWeather(args);
    console.log(`เรียก get_weather(${JSON.stringify(args)}) →`, result);

    // ส่งผลลัพธ์กลับให้โมเดล โดยอ้าง tool_call_id เดียวกัน
    messages.push({
      role: "tool",
      tool_call_id: toolCall.id,
      content: JSON.stringify(result),
    });
  }
}

console.log("\n--- history ที่ส่งไปรอบสุดท้าย ---");
for (const m of messages) {
  console.log(m.role, m.tool_call_id ?? "", m.content ?? "(tool_calls)");
}
