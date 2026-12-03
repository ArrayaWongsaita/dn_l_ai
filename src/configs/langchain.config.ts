import { ChatOpenAI } from "@langchain/openai";
import type { ChatOpenAIFields } from "@langchain/openai";
import { env } from "./env.config.js";

/**
 * LangChain config กลาง
 *
 * ใช้ endpoint เดียวกับ lessons ที่ผ่านมา (OpenAI-compatible)
 * แต่เปลี่ยนจาก axios มาเป็น ChatOpenAI ที่ LangChain เตรียมไว้ให้
 */

/** สร้าง ChatOpenAI ที่ต่อ endpoint ใน .env แล้ว — ส่งเฉพาะค่าที่อยากเปลี่ยน */
export function createLlm(overrides: ChatOpenAIFields = {}) {
  return new ChatOpenAI({
    model: env.LLM_MODEL,
    apiKey: env.API_KEY,
    configuration: { baseURL: env.BASE_URL },
    temperature: 0,
    ...overrides,
  });
}

export const llm = createLlm();
