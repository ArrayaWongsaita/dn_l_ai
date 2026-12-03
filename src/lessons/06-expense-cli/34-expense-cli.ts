import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { HumanMessage } from "@langchain/core/messages";
import { MemorySaver } from "@langchain/langgraph";
import { createAgent } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { expenseTools } from "../../tools/expense.tool.js";

/**
 * Lesson 34: Expense CLI (ยังไม่มี permission ตอนลบ)
 *
 * agent มี CRUD ครบ → สั่งด้วยภาษาธรรมชาติได้
 * แต่ delete_expense ทำงานทันทีโดยไม่ถาม → ใช้เป็นบทเปรียบเทียบกับ 35-36
 *
 * รัน: pnpm run 34
 * พิมพ์ exit เพื่อออก
 */

const agent = createAgent({
  model: llm,
  tools: expenseTools,
  systemPrompt: [
    "คุณเป็นผู้ช่วยจดรายจ่ายภาษาไทย",
    "ตอบสั้น ๆ กระชับ",
    "ถ้าผู้ใช้บอกจำนวนเงิน ให้แปลงเป็นตัวเลขบาท",
    "ใช้ summarize_expenses เมื่อถูกถามยอดรวม",
  ].join("\n"),
  checkpointer: new MemorySaver(),
});

const config = { configurable: { thread_id: "expense-cli-1" } };
const rl = readline.createInterface({ input: stdin, output: stdout });

console.log('Expense CLI พร้อมแล้ว — พิมพ์รายการ หรือ "exit" เพื่อออก\n');

while (true) {
  let input: string;

  try {
    input = (await rl.question("คุณ: ")).trim();
  } catch {
    break;
  }

  if (!input) continue;
  if (input === "exit" || input === "quit") break;

  const result = await agent.invoke(
    { messages: [new HumanMessage(input)] },
    config,
  );

  console.log(`AI: ${result.messages.at(-1)?.text}\n`);
}

rl.close();
