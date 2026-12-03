import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { BaseMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";

/**
 * Lesson 16: CLI chat ด้วย LangChain
 *
 * เทียบกับ lesson 07:
 * - 07 เขียน tool loop + JSON.parse + ToolMessage เอง
 * - 16 ใช้ bindTools() + ToolMessage จาก LangChain
 *
 * รัน: pnpm run 16
 * พิมพ์ exit เพื่อออก
 */

const llmWithTools = llm.bindTools([calculateTool]);

const rl = readline.createInterface({ input: stdin, output: stdout });

const messages: BaseMessage[] = [
  new SystemMessage(
    "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ และถ้ามีการคำนวณเลขให้เรียก tool calculate เสมอ",
  ),
];

console.log('CLI chat (LangChain) พร้อมแล้ว — พิมพ์คำถาม หรือ "exit" เพื่อออก\n');

while (true) {
  let input: string;

  try {
    input = (await rl.question("คุณ: ")).trim();
  } catch {
    break; // stdin ถูกปิด (Ctrl+D หรือ pipe จบ)
  }

  if (!input) continue;
  if (input === "exit" || input === "quit") break;

  messages.push(new HumanMessage(input));

  // วนจนโมเดลตอบเป็นข้อความปกติ (ไม่ขอเรียก tool แล้ว)
  while (true) {
    const response = await llmWithTools.invoke(messages);
    messages.push(response);

    const toolCalls = response.tool_calls ?? [];
    if (toolCalls.length === 0) {
      console.log(`AI: ${response.text}\n`);
      break;
    }

    // รัน tool ทุกตัวที่โมเดลขอ แล้วเก็บ ToolMessage ลง history
    for (const toolCall of toolCalls) {
      const toolMessage = await calculateTool.invoke(toolCall);
      console.log(`  [tool] ${toolCall.name}(${JSON.stringify(toolCall.args)}) → ${toolMessage.text}`);
      messages.push(toolMessage);
    }
  }
}

rl.close();
