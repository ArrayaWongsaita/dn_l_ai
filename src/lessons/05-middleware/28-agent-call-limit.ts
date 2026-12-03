import { HumanMessage } from "@langchain/core/messages";
import { createAgent, modelCallLimitMiddleware } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";

/**
 * Lesson 28: modelCallLimitMiddleware
 *
 * กัน agent วนเรียกโมเดลไม่จบ (และกันค่าใช้จ่ายบานปลาย)
 *
 * runLimit  = จำนวน model call สูงสุดต่อ 1 invocation
 * exitBehavior:
 *   "end"   → หยุดอย่างสุภาพ
 *   "error" → โยน error
 *
 * ตัวอย่าง: runLimit = 1 ทำให้ agent เรียก tool ได้
 * แต่ไม่มีโควตาสำหรับเรียกโมเดลรอบสองเพื่อสรุปคำตอบ
 */

const limitMiddleware = modelCallLimitMiddleware({
  runLimit: 1,
  exitBehavior: "end",
});

const agent = createAgent({
  model: llm,
  tools: [calculateTool],
  systemPrompt: "ใช้ tool calculate เมื่อต้องคำนวณเลข",
  middleware: [limitMiddleware],
});

const result = await agent.invoke({
  messages: [new HumanMessage("123 * 45 เท่ากับเท่าไร")],
});

console.log("messages:");
for (const message of result.messages) {
  console.log(`- ${message.type}: ${String(message.text).slice(0, 80)}`);
}

console.log("\nหมายเหตุ: ไม่มีคำตอบสุดท้าย เพราะโควตา model call หมดก่อน");
