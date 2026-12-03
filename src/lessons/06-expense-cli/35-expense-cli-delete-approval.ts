import { HumanMessage } from "@langchain/core/messages";
import { Command, MemorySaver } from "@langchain/langgraph";
import { createAgent, humanInTheLoopMiddleware } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { prisma } from "../../configs/prisma.config.js";
import { expenseTools } from "../../tools/expense.tool.js";
import {
  addExpense,
  listExpenses,
} from "../../services/expense.service.js";

/**
 * Lesson 35: Expense CLI + ขออนุมัติก่อนลบ
 *
 * เพิ่ม humanInTheLoopMiddleware เฉพาะ delete_expense
 * - add / list / update ทำงานทันที
 * - delete ต้อง approve ก่อน
 *
 * บทนี้เป็นแบบ scripted: สร้างรายการ → สั่งลบ → approve
 * บท 36 จะทำ CLI จริงที่ถาม y/n
 */

const seeded = await addExpense({
  title: "รายการทดสอบลบ",
  amountBaht: 50,
  category: "test",
});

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

const config = { configurable: { thread_id: "expense-hitl-demo" } };

// ---------- รอบที่ 1: ขอลบ → ถูก pause ----------
const pending = await agent.invoke(
  {
    messages: [new HumanMessage(`ลบรายการ id ${seeded.id} ให้หน่อย`)],
  },
  config,
);

if (!pending.__interrupt__?.length) {
  // โมเดลไม่ได้เรียก delete_expense → ไม่มีอะไรรออนุมัติ ห้าม resume
  console.log("โมเดลไม่ได้ขอลบ:", pending.messages.at(-1)?.text);
} else {
  console.log("interrupt:");
  console.dir(pending.__interrupt__, { depth: null });

  // ---------- รอบที่ 2: อนุมัติ ----------
  const resumed = await agent.invoke(
    new Command({ resume: { decisions: [{ type: "approve" }] } }),
    config,
  );

  console.log("\nAI:", resumed.messages.at(-1)?.text);
}

// เก็บกวาด: ถ้ารายการตัวอย่างยังไม่ถูกลบ (เช่นโมเดลไม่ได้เรียก tool) ให้ลบทิ้ง
await prisma.expense.deleteMany({ where: { id: seeded.id } });

const remaining = await listExpenses({ limit: 5 });
console.log(
  "รายการที่ยังเหลือ:",
  remaining.map((row) => `${row.id}:${row.title}`),
);
