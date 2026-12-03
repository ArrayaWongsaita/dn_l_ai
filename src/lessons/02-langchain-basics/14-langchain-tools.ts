import { HumanMessage } from "@langchain/core/messages";
import type { BaseMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";

/**
 * Lesson 14: Tools ด้วย LangChain
 *
 * เทียบกับ lesson 04-05:
 * - 04-05 เขียน schema + tool loop เอง
 * - 14 ใช้ tool() + bindTools() + ToolMessage
 *
 * flow เดิม: user → AI ขอเรียก tool → เรารัน → ส่ง ToolMessage กลับ → AI ตอบ
 */

const llmWithTools = llm.bindTools([calculateTool]);

const messages: BaseMessage[] = [
  new HumanMessage("123 * 45 เท่ากับเท่าไร"),
];

// ---------- รอบที่ 1: โมเดลขอเรียก tool ----------
const first = await llmWithTools.invoke(messages);
console.log("tool_calls:", first.tool_calls);

const toolCall = first.tool_calls?.[0];
if (!toolCall) {
  throw new Error("โมเดลไม่ได้เรียก tool");
}

// ---------- รัน tool จริง ----------
// ส่ง ToolCall ทั้งก้อนได้ LangChain จะดึง args + ตรวจ schema ให้
// และคืน ToolMessage ที่พร้อมส่งกลับให้โมเดลเลย
const toolMessage = await calculateTool.invoke(toolCall);
console.log("tool message:", toolMessage);

// ---------- รอบที่ 2: ส่งผลกลับให้โมเดล ----------
messages.push(first);
messages.push(toolMessage);

const final = await llmWithTools.invoke(messages);
console.log("final:", final.text);
