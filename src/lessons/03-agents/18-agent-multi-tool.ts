import { AIMessage, HumanMessage } from "@langchain/core/messages";
import { createAgent } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";
import { weatherTool } from "../../tools/weather.langchain.js";

/**
 * Lesson 18: Agent หลาย tools
 *
 * เพิ่ม tool ตัวที่สอง แล้วปล่อยให้ agent ตัดสินใจเองว่าจะเรียกตัวไหน
 * - get_weather → ข้อมูลอากาศ
 * - calculate   → คำนวณเลข
 *
 * สังเกต: เราไม่ต้องเขียน if/else เลือก tool เอง
 * โมเดลอ่าน description + schema ของแต่ละ tool แล้วเลือก
 */

const agent = createAgent({
  model: llm,
  tools: [weatherTool, calculateTool],
  systemPrompt: [
    "คุณเป็นผู้ช่วยภาษาไทย ตอบสั้น ๆ",
    "ใช้ get_weather เมื่อถามอากาศ",
    "ใช้ calculate เมื่อต้องคำนวณเลข",
  ].join("\n"),
});

const result = await agent.invoke({
  messages: [
    new HumanMessage(
      "วันนี้อากาศที่กรุงเทพฯ เป็นยังไง แล้ว 123 * 45 เท่ากับเท่าไร",
    ),
  ],
});

// ดูว่า agent เรียก tool อะไรบ้าง
for (const message of result.messages) {
  if (AIMessage.isInstance(message) && message.tool_calls?.length) {
    console.log(
      "tool calls:",
      message.tool_calls.map((call) => ({
        name: call.name,
        args: call.args,
      })),
    );
  }

  console.log(`[${message.type}]`, message.text);
}

console.log("\nfinal:", result.messages.at(-1)?.text);
