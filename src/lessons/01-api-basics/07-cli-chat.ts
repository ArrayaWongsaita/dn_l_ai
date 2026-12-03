import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { llmClient } from "../../configs/axios.config.js";
import { env } from "../../configs/env.config.js";
import {
  calculatorArgsSchema,
  calculatorTool,
} from "../../tools/calculator.tool.js";
import { calculate } from "../../services/calculator.service.js";

/**
 * Lesson 07: CLI chat + calculator tool
 *
 * รัน: pnpm run 07
 * ตัวอย่าง: "123 * 45 เท่ากับเท่าไร" แล้ว Enter
 * พิมพ์ exit เพื่อออก
 *
 * สิ่งที่ได้เรียน:
 * - รับ input จาก terminal ด้วย readline
 * - เก็บ history ไว้คุยต่อเนื่อง
 * - tool loop: โมเดลขอเรียก calculate → เรารัน → ส่งผลกลับ → โมเดลตอบ
 */

type ToolCall = {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
};

type ChatMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
};

async function chat(messages: ChatMessage[]) {
  const response = await llmClient.post("/chat/completions", {
    model: env.LLM_MODEL,
    messages,
    tools: [calculatorTool],
    tool_choice: "auto",
    temperature: 0,
  });

  return response.data.choices[0];
}

async function runTool(toolCall: ToolCall) {
  if (toolCall.function.name !== "calculate") {
    return { error: `ไม่รู้จัก tool: ${toolCall.function.name}` };
  }

  // arguments มาเป็น string ของ JSON → parse + validate ด้วย zod
  const args = calculatorArgsSchema.parse(
    JSON.parse(toolCall.function.arguments),
  );
  const result = calculate(args);

  console.log("  [tool] calculate →", result);
  return result;
}

const rl = readline.createInterface({ input: stdin, output: stdout });

const messages: ChatMessage[] = [
  {
    role: "system",
    content:
      "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ และถ้ามีการคำนวณเลขให้เรียก tool calculate เสมอ",
  },
];

console.log('CLI chat พร้อมแล้ว — พิมพ์คำถาม หรือ "exit" เพื่อออก\n');

// ---------- ข้อ 1: วนรับคำถามจาก terminal ----------
// วนถามด้วย rl.question("คุณ: ") จนผู้ใช้พิมพ์ exit/quit หรือ stdin ถูกปิด (ข้ามบรรทัดว่าง)
// แล้ว push คำถามลง messages เป็น role "user"
// แนวทาง: rl.question โยน error เมื่อ stdin ปิด (Ctrl+D) — ใช้ try/catch แล้ว break
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: tool loop ในแต่ละคำถาม ----------
// (เขียนไว้ใน loop ของข้อ 1) เรียก chat ซ้ำจนโมเดลตอบเป็นข้อความปกติ แล้วพิมพ์ "AI: ..."
// ระหว่างนั้น ทุก tool call ให้รันด้วย runTool แล้ว push ผลกลับเป็น role "tool"
// แนวทาง: เหมือน lesson 05 แต่ไม่มีจำนวนรอบตายตัว และ history ต่อเนื่องข้ามคำถาม
// 👉 เขียนโค้ดตรงนี้

rl.close();
