import { HumanMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 08: LangChain — เรียกโมเดลครั้งแรกด้วย invoke()
 *
 * เทียบกับ lesson 01:
 *   axios.post("/chat/completions", { messages: [...] })
 *   → llm.invoke([...messages])
 *
 * LangChain จัดการ request/response ให้ เหลือแค่ฝั่งเรา:
 * - ส่ง message
 * - อ่าน content กับ usage กลับมา
 */

const response = await llm.invoke([
  new HumanMessage("สวัสดี แนะนำตัวสั้น ๆ 1 ประโยค"),
]);

console.log("content:", response.content);
console.log("usage:", response.usage_metadata);

// สังเกตว่า response เป็น AIMessage ไม่ใช่ JSON ดิบ
// - response.content        → ข้อความตอบ
// - response.usage_metadata → input/output/total tokens
// - response.tool_calls     → tool ที่โมเดลอยากเรียก (ยังไม่ใช้ใน lesson นี้)
