import { HumanMessage } from "@langchain/core/messages";
import { createAgent, tool, toolRetryMiddleware } from "langchain";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 27: toolRetryMiddleware
 *
 * tool ที่เรียก external API อาจล้มเหลวชั่วคราว
 * middleware นี้ retry ให้อัตโนมัติด้วย exponential backoff
 *
 * ตัวอย่างนี้ tool จะ fail 2 ครั้งแรก แล้วสำเร็จครั้งที่ 3
 */

let attempts = 0;

const flakyTool = tool(
  async ({ query }) => {
    attempts += 1;

    if (attempts < 3) {
      throw new Error(`network error (attempt ${attempts})`);
    }

    return { query, data: "ผลการค้นหาตัวอย่าง" };
  },
  {
    name: "flaky_lookup",
    description: "ค้นหาข้อมูลจากระบบที่บางครั้งล้มเหลวชั่วคราว",
    schema: z.object({ query: z.string() }),
  },
);

const retryMiddleware = toolRetryMiddleware({
  maxRetries: 3,
  initialDelayMs: 50,
  jitter: false,
});

const agent = createAgent({
  model: llm,
  tools: [flakyTool],
  systemPrompt: "ใช้ tool flaky_lookup ทุกครั้งที่ถูกขอให้ค้นหา",
  middleware: [retryMiddleware],
});

const result = await agent.invoke({
  messages: [new HumanMessage("ช่วยค้นหา hello ให้หน่อย")],
});

console.log("attempts ที่ tool ถูกเรียก:", attempts);
console.log("AI:", result.messages.at(-1)?.text);
