import { HumanMessage } from "@langchain/core/messages";
import { Command, MemorySaver, interrupt } from "@langchain/langgraph";
import { createAgent, tool } from "langchain";
import * as z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 51: interrupt ใน tool
 *
 * วาง interrupt() ไว้ใน tool ได้เลย
 * tool จะ pause ทุกครั้งที่ถูกเรียก จนกว่าจะมี resume value
 *
 * กฎสำคัญ:
 * - โค้ดก่อน interrupt() จะรันซ้ำเมื่อ resume → ต้อง idempotent
 * - อย่า wrap interrupt() ด้วย try/catch
 */

const sendEmailTool = tool(
  async ({ to, subject }) => {
    const approved = interrupt({
      action: "send_email",
      to,
      subject,
      message: "อนุมัติให้ส่งอีเมลนี้ไหม?",
    });

    if (approved !== true) {
      return "ผู้ใช้ไม่อนุมัติ — ยกเลิกการส่งอีเมล";
    }

    return `ส่งอีเมลถึง ${to} เรื่อง "${subject}" แล้ว`;
  },
  {
    name: "send_email",
    description: "ส่งอีเมล (ต้องอนุมัติก่อน)",
    schema: z.object({
      to: z.string(),
      subject: z.string(),
    }),
  },
);

const agent = createAgent({
  model: llm,
  tools: [sendEmailTool],
  systemPrompt: "ใช้ tool send_email เมื่อถูกขอให้ส่งอีเมล",
  checkpointer: new MemorySaver(),
});

const config = { configurable: { thread_id: "tool-interrupt-1" } };

const paused = await agent.invoke(
  {
    messages: [
      new HumanMessage("ส่งอีเมลถึง bob@example.com เรื่องนัดประชุม"),
    ],
  },
  config,
);

console.log("interrupt:");
console.dir(paused.__interrupt__, { depth: null });

const resumed = await agent.invoke(
  new Command({ resume: true }),
  config,
);

console.log("\nAI:", resumed.messages.at(-1)?.text);
