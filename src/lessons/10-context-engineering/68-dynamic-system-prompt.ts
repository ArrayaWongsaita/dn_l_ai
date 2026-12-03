import { HumanMessage } from "@langchain/core/messages";
import { createAgent, dynamicSystemPromptMiddleware } from "langchain";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 68: Dynamic system prompt
 *
 * system prompt ไม่จำเป็นต้องคงที่
 * dynamicSystemPromptMiddleware ปรับ prompt ก่อนเรียกโมเดลทุกครั้ง
 * โดยอ่านจาก state หรือ runtime context
 */

const contextSchema = z.object({
  language: z.enum(["th", "en"]),
});

type Context = z.infer<typeof contextSchema>;

const languagePrompt = dynamicSystemPromptMiddleware<Context>(
  (_state, runtime) => {
    if (runtime.context.language === "en") {
      return "You are a helpful assistant. Answer in English, one sentence only.";
    }

    return "คุณเป็นผู้ช่วยภาษาไทย ตอบเป็นภาษาไทยสั้น ๆ หนึ่งประโยค";
  },
);

const agent = createAgent({
  model: llm,
  tools: [],
  contextSchema,
  middleware: [languagePrompt],
});

const thai = await agent.invoke(
  { messages: [new HumanMessage("สวัสดี ช่วยแนะนำตัวหน่อย")] },
  { context: { language: "th" } },
);

const english = await agent.invoke(
  { messages: [new HumanMessage("Hello, introduce yourself")] },
  { context: { language: "en" } },
);

console.log("TH:", thai.messages.at(-1)?.text);
console.log("EN:", english.messages.at(-1)?.text);
