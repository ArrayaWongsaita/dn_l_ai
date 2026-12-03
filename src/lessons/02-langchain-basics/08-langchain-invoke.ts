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

// ---------- ข้อ 1: เรียกโมเดลด้วย llm.invoke() ----------
// ส่ง HumanMessage "สวัสดี แนะนำตัวสั้น ๆ 1 ประโยค" แล้วพิมพ์ content และ usage ของคำตอบ
// แนวทาง: response เป็น AIMessage ไม่ใช่ JSON ดิบ — ดู response.content กับ response.usage_metadata
// 👉 เขียนโค้ดตรงนี้
