import { HumanMessage } from "@langchain/core/messages";
import {
  createAgent,
  modelFallbackMiddleware,
  tool,
  toolErrorMiddleware,
} from "langchain";
import * as z from "zod";
import { createLlm, llm } from "../../configs/langchain.config.js";

/**
 * Lesson 88: Tool error + model fallback
 *
 * 1) toolErrorMiddleware → เปลี่ยน exception ของ tool เป็น error ToolMessage
 *    ให้โมเดลอ่านและตอบผู้ใช้ได้ ไม่ทำให้ทั้ง run พัง
 * 2) modelFallbackMiddleware → ถ้าโมเดลหลักล้มเหลว ให้ลองโมเดลสำรอง
 */

const brokenTool = tool(
  async () => {
    throw new Error("upstream 503");
  },
  {
    name: "broken_lookup",
    description: "ค้นหาข้อมูลจากระบบที่กำลังล่ม",
    schema: z.object({ query: z.string() }),
  },
);

const errorMiddleware = toolErrorMiddleware({
  onError: (error, request) => {
    // log รายละเอียดจริงไว้ฝั่ง server
    console.error(`[tool-error] ${request.toolCall.name}:`, error);

    // ส่งให้โมเดลเฉพาะ "ชนิด" ของปัญหา ไม่ส่ง error message ดิบ
    // (อาจมี path / host / ข้อมูลภายในที่ไม่ควรหลุดไปถึงผู้ใช้)
    return `tool ${request.toolCall.name} ใช้งานไม่ได้ชั่วคราว กรุณาลองใหม่ภายหลัง`;
  },
});

const toolAgent = createAgent({
  model: llm,
  tools: [brokenTool],
  systemPrompt: "ใช้ broken_lookup เมื่อถูกขอให้ค้นหา",
  middleware: [errorMiddleware],
});

const toolResult = await toolAgent.invoke({
  messages: [new HumanMessage("ช่วยค้นหา hello ให้หน่อย")],
});

console.log("tool error flow:");
console.log(toolResult.messages.at(-1)?.text);

// ---------- model fallback ----------
const brokenModel = createLlm({ model: "definitely-not-a-real-model" });

const fallbackMiddleware = modelFallbackMiddleware(llm);

const fallbackAgent = createAgent({
  model: brokenModel,
  tools: [],
  systemPrompt: "ตอบสั้น ๆ",
  middleware: [fallbackMiddleware],
});

try {
  const fallbackResult = await fallbackAgent.invoke({
    messages: [new HumanMessage("สวัสดี ตอบสั้น ๆ")],
  });

  console.log("\nfallback result:", fallbackResult.messages.at(-1)?.text);
} catch (error) {
  console.log("\nfallback error:", error instanceof Error ? error.message : error);
  console.log("หมายเหตุ: fallback ต้องมี provider/model สำรองที่ใช้ได้จริง");
}
