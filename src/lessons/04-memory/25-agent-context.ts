import { HumanMessage } from "@langchain/core/messages";
import { createAgent, tool } from "langchain";
import type { ToolRuntime } from "langchain";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 25: contextSchema + runtime.context
 *
 * context = ข้อมูลประกอบการเรียก "ครั้งนั้น" (per-run)
 * ไม่ได้เก็บใน history และไม่ปนกับ memory
 *
 * tool อ่าน context ได้ผ่าน ToolRuntime (typed)
 */

const userContextSchema = z.object({
  userId: z.string(),
  plan: z.enum(["free", "pro"]),
});

const getUserProfile = tool(
  async (_input, runtime: ToolRuntime<unknown, typeof userContextSchema>) => {
    // runtime.context ได้ type { userId: string; plan: "free" | "pro" } จาก schema
    const { userId, plan } = runtime.context;
    return JSON.stringify({ userId, plan });
  },
  {
    name: "get_user_profile",
    description: "อ่านข้อมูลผู้ใช้ปัจจุบันจาก runtime context",
    schema: z.object({}),
  },
);

const agent = createAgent({
  model: llm,
  tools: [getUserProfile],
  systemPrompt:
    "คุณเป็นผู้ช่วยภาษาไทย ใช้ tool get_user_profile เมื่อถูกถามข้อมูลผู้ใช้",
  contextSchema: userContextSchema,
});

// ส่ง context ไปพร้อม invocation (ไม่ใช่ใน messages)
const result = await agent.invoke(
  { messages: [new HumanMessage("ข้อมูลผู้ใช้ปัจจุบันคืออะไร")] },
  { context: { userId: "u-123", plan: "pro" } },
);

console.log("AI:", result.messages.at(-1)?.text);
