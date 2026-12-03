import { HumanMessage } from "@langchain/core/messages";
import { createAgent, tool } from "langchain";
import type { ReactAgent } from "langchain";
import * as z from "zod";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";
import { weatherTool } from "../../tools/weather.langchain.js";

/**
 * Lesson 57: Multi-agent (delegation)
 *
 * วิธีที่ตรงไปตรงมา: สร้าง expert agents แล้วห่อเป็น tools ให้ supervisor
 * - weather expert → get_weather
 * - math expert    → calculate
 * - supervisor     → เลือก expert ที่เหมาะสม
 *
 * นี่คือ pattern "agents as tools" ซึ่งใช้ได้จริงและ debug ง่าย
 */

const weatherExpert = createAgent({
  model: llm,
  tools: [weatherTool],
  systemPrompt: "คุณเป็นผู้เชี่ยวชาญอากาศ ตอบสั้น ๆ โดยใช้ get_weather",
});

const mathExpert = createAgent({
  model: llm,
  tools: [calculateTool],
  systemPrompt: "คุณเป็นผู้เชี่ยวชาญคำนวณ ตอบสั้น ๆ โดยใช้ calculate",
});

// ห่อ agent เป็น tool: รับคำถาม → ให้ expert ทำงานจนจบ → คืนคำตอบสุดท้าย
function agentAsTool(
  agent: ReactAgent,
  name: string,
  description: string,
) {
  return tool(
    async ({ question }) => {
      const result = await agent.invoke({
        messages: [new HumanMessage(question)],
      });
      return result.messages.at(-1)?.text ?? "";
    },
    { name, description, schema: z.object({ question: z.string() }) },
  );
}

const askWeatherExpert = agentAsTool(
  weatherExpert,
  "ask_weather_expert",
  "ถามผู้เชี่ยวชาญด้านอากาศ",
);
const askMathExpert = agentAsTool(
  mathExpert,
  "ask_math_expert",
  "ถามผู้เชี่ยวชาญด้านคำนวณ",
);

const supervisor = createAgent({
  model: llm,
  tools: [askWeatherExpert, askMathExpert],
  systemPrompt: [
    "คุณเป็นหัวหน้าที่ต้องส่งงานให้ผู้เชี่ยวชาญ",
    "ถามอากาศ → ask_weather_expert",
    "ถามคำนวณ → ask_math_expert",
    "สรุปคำตอบสุดท้ายเป็นภาษาไทย",
  ].join("\n"),
});

const result = await supervisor.invoke({
  messages: [
    new HumanMessage(
      "ช่วยถามผู้เชี่ยวชาญว่าอากาศกรุงเทพฯ เป็นไง และ 123 * 45 เท่ากับเท่าไร",
    ),
  ],
});

console.log("final:", result.messages.at(-1)?.text);
