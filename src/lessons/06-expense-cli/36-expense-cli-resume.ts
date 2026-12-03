import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { HumanMessage } from "@langchain/core/messages";
import { Command, MemorySaver } from "@langchain/langgraph";
import { createAgent, humanInTheLoopMiddleware } from "langchain";
import type { Decision, HITLRequest } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { prisma } from "../../configs/prisma.config.js";
import { expenseTools } from "../../tools/expense.tool.js";
import { addExpense } from "../../services/expense.service.js";

/**
 * Lesson 36: CLI จริง — ถาม y/n ก่อนลบ
 *
 * ใช้ humanInTheLoopMiddleware (batched mode)
 * เมื่อ agent pause จะมี __interrupt__ ที่บอก actionRequests
 * เราแสดงรายละเอียด แล้ว resume ด้วย decisions ตามลำดับ
 *
 * รัน: pnpm run 36
 * decision types อื่น (edit/respond) ดู lesson 29
 */

const hitlMiddleware = humanInTheLoopMiddleware({
  interruptOn: {
    delete_expense: {
      allowedDecisions: ["approve", "reject"],
      description: "⚠️ ต้องอนุมัติก่อนลบรายการ",
    },
  },
});

const agent = createAgent({
  model: llm,
  tools: expenseTools,
  systemPrompt:
    "คุณเป็นผู้ช่วยจดรายจ่ายภาษาไทย ใช้ delete_expense เมื่อถูกขอให้ลบ",
  middleware: [hitlMiddleware],
  checkpointer: new MemorySaver(),
});

const config = { configurable: { thread_id: "expense-cli-hitl" } };
const rl = readline.createInterface({ input: stdin, output: stdout });

// สร้างรายการตัวอย่างไว้ให้ลองลบ
const seeded = await addExpense({
  title: "กาแฟสำหรับทดสอบลบ",
  amountBaht: 65,
  category: "food",
});

console.log(`ตัวอย่างรายการ id=${seeded.id} (กาแฟ 65 บาท)`);
console.log('พิมพ์ "ลบรายการ id ' + seeded.id + '" เพื่อทดสอบ\n');

async function runTurn(input: string) {
  let result = await agent.invoke(
    { messages: [new HumanMessage(input)] },
    config,
  );

  while (result.__interrupt__?.length) {
    const decisions: Decision[] = [];

    for (const interrupt of result.__interrupt__) {
      // batched mode: value = { actionRequests, reviewConfigs }
      const value = interrupt.value as HITLRequest;

      for (const action of value.actionRequests) {
        console.log(`\n🔐 ขออนุมัติ: ${action.name}`);
        console.log("   args:", JSON.stringify(action.args));
        if (action.description) console.log("   ", action.description);

        const answer = (await rl.question("อนุมัติ? (y/n): "))
          .trim()
          .toLowerCase();

        decisions.push(
          answer === "y"
            ? { type: "approve" }
            : { type: "reject", message: "ผู้ใช้ไม่อนุมัติให้ลบรายการนี้" },
        );
      }
    }

    result = await agent.invoke(
      new Command({ resume: { decisions } }),
      config,
    );
  }

  console.log(`AI: ${result.messages.at(-1)?.text}\n`);
}

console.log('Expense CLI (HITL) พร้อมแล้ว — พิมพ์ "exit" เพื่อออก\n');

while (true) {
  let input: string;

  try {
    input = (await rl.question("คุณ: ")).trim();
  } catch {
    break;
  }

  if (!input) continue;
  if (input === "exit" || input === "quit") break;

  await runTurn(input);
}

rl.close();

// เก็บกวาด: ลบรายการตัวอย่าง ถ้ายังไม่ได้ถูกลบระหว่างทดสอบ
await prisma.expense.deleteMany({ where: { id: seeded.id } });
