import { HumanMessage } from "@langchain/core/messages";
import { createAgent, createMiddleware } from "langchain";
import z from "zod";
import { createLlm, llm } from "../../configs/langchain.config.js";

/**
 * Lesson 71: Model routing
 *
 * ไม่ใช่ทุกงานต้องใช้โมเดลเดียวกัน
 * - งานง่าย/สั้น → โมเดลเล็ก หรือ maxTokens ต่ำ
 * - งานยาก/ยาว → โมเดลใหญ่
 *
 * ตัวอย่างนี้ route ตาม context.tier
 * (ใน production อาจใช้ modelFallbackMiddleware เมื่อโมเดลหลักล่ม)
 */

// demo ใช้โมเดลเดียวกันแต่จำกัด maxTokens — ของจริงเปลี่ยน model เป็นตัวเล็กกว่า
const cheapModel = createLlm({ maxTokens: 200 });

const contextSchema = z.object({
  tier: z.enum(["budget", "premium"]),
});

const router = createMiddleware({
  name: "ModelRouter",
  contextSchema,
  wrapModelCall: (request, handler) => {
    const tier = request.runtime.context.tier;
    const model = tier === "budget" ? cheapModel : llm;

    console.log(`[router] tier=${tier} model=${tier === "budget" ? "cheap" : "premium"}`);

    return handler({ ...request, model });
  },
});

const agent = createAgent({
  model: llm,
  tools: [],
  systemPrompt: "ตอบสั้น ๆ",
  contextSchema,
  middleware: [router],
});

const budget = await agent.invoke(
  { messages: [new HumanMessage("อธิบาย AI สั้น ๆ")] },
  { context: { tier: "budget" } },
);

const premium = await agent.invoke(
  { messages: [new HumanMessage("อธิบาย AI สั้น ๆ")] },
  { context: { tier: "premium" } },
);

console.log("\nbudget:", budget.messages.at(-1)?.text);
console.log("premium:", premium.messages.at(-1)?.text);
