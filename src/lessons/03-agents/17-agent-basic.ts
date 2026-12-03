import { HumanMessage } from "@langchain/core/messages";
import { createAgent } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";

/**
 * Lesson 17: Agent พื้นฐานด้วย createAgent
 *
 * Lesson 16 เราเขียน tool loop เอง (invoke → tool_calls → ToolMessage → invoke)
 * createAgent ห่อ loop นั้นให้ เหลือแค่:
 *   - model
 *   - tools
 *   - systemPrompt
 *
 * Agent จะเลือกเองว่าจะเรียก tool กี่ครั้ง วนจนได้คำตอบสุดท้าย
 */

const agent = createAgent({
  model: llm,
  tools: [calculateTool],
  systemPrompt:
    "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ และถ้ามีการคำนวณเลขให้เรียก tool calculate เสมอ",
});

const result = await agent.invoke({
  messages: [new HumanMessage("123 * 45 เท่ากับเท่าไร")],
});

// ดูทุก message ใน loop: human → ai(tool_calls) → tool → ai(คำตอบ)
for (const message of result.messages) {
  console.log(`[${message.type}]`, message.text);
}

console.log("\nfinal:", result.messages.at(-1)?.text);
