import { HumanMessage } from "@langchain/core/messages";
import { MemorySaver } from "@langchain/langgraph";
import { createAgent, tool } from "langchain";
import type { ToolRuntime } from "langchain";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 84: Agent custom state
 *
 * stateSchema = ข้อมูลที่ persist ไปกับ thread (เมื่อมี checkpointer)
 * ต่างจาก context ที่เป็น per-run
 *
 * tool อ่าน state ได้จาก runtime.state
 */

const stateSchema = z.object({
  userId: z.string().default("guest"),
  plan: z.enum(["free", "pro"]).default("free"),
  conversationCount: z.number().default(0),
});

const readUserState = tool(
  async (_input, runtime: ToolRuntime<typeof stateSchema>) => {
    return JSON.stringify({
      userId: runtime.state.userId,
      plan: runtime.state.plan,
      conversationCount: runtime.state.conversationCount,
    });
  },
  {
    name: "read_user_state",
    description: "อ่าน custom state ของผู้ใช้",
    schema: z.object({}),
  },
);

const agent = createAgent({
  model: llm,
  tools: [readUserState],
  systemPrompt:
    "คุณเป็นผู้ช่วยภาษาไทย ใช้ read_user_state เมื่อถูกถามข้อมูล state ผู้ใช้",
  stateSchema,
  checkpointer: new MemorySaver(),
});

const config = { configurable: { thread_id: "state-demo-1" } };

// ใส่ custom state มาพร้อม invocation แรก
const first = await agent.invoke(
  {
    messages: [new HumanMessage("ข้อมูล state ผู้ใช้คืออะไร")],
    userId: "u-42",
    plan: "pro",
    conversationCount: 1,
  },
  config,
);

console.log("first:", first.messages.at(-1)?.text);

// invocation ที่สองไม่ต้องส่ง custom state ซ้ำ — checkpointer จำให้
const second = await agent.invoke(
  { messages: [new HumanMessage("ยืนยัน state ผู้ใช้อีกครั้ง")] },
  config,
);

console.log("\nsecond:", second.messages.at(-1)?.text);
console.log("\nstate ที่บันทึก:", {
  userId: second.userId,
  plan: second.plan,
  conversationCount: second.conversationCount,
});
