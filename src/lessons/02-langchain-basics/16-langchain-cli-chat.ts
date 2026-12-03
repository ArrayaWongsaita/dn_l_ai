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

const rl = readline.createInterface({ input: stdin, output: stdout });

const messages: BaseMessage[] = [
  new SystemMessage(
    "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ และถ้ามีการคำนวณเลขให้เรียก tool calculate เสมอ",
  ),
];

console.log('CLI chat (LangChain) พร้อมแล้ว — พิมพ์คำถาม หรือ "exit" เพื่อออก\n');

// ---------- ข้อ 1: CLI chat + tool loop ด้วย LangChain ----------
// ทำแบบ lesson 07 แต่ใช้ LangChain:
//   - วนรับคำถามจนพิมพ์ exit/quit หรือ stdin ปิด แล้วเก็บเป็น HumanMessage
//   - เรียกโมเดลที่ผูก calculateTool ซ้ำจนไม่มี tool_calls แล้วพิมพ์ "AI: ..."
//   - ทุก tool call ให้ invoke tool แล้ว push ToolMessage ลง history (พิมพ์ "[tool] ..." ด้วย)
// แนวทาง: llm.bindTools([calculateTool]) + calculateTool.invoke(toolCall)
// 👉 เขียนโค้ดตรงนี้

rl.close();
