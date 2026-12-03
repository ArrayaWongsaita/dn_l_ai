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

while (true) {
  let input: string;

  try {
    input = (await rl.question("คุณ: ")).trim();
  } catch {
    break; // stdin ถูกปิด (Ctrl+D หรือ pipe จบ)
  }

  if (!input) continue;
  if (input === "exit" || input === "quit") break;

  messages.push({ role: "user", content: input });

  // วนจนกว่าโมเดลจะตอบเป็นข้อความปกติ (ไม่ขอเรียก tool แล้ว)
  while (true) {
    const choice = await chat(messages);
    const message = choice.message;
    messages.push(message);

    // เช็คจาก tool_calls โดยตรง (บาง provider ส่ง finish_reason = "stop" มาด้วย)
    if (!message.tool_calls?.length) {
      console.log(`AI: ${message.content}\n`);
      break;
    }

    for (const toolCall of message.tool_calls ?? []) {
      const result = await runTool(toolCall);

      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: JSON.stringify(result),
      });
    }
  }
}

rl.close();
