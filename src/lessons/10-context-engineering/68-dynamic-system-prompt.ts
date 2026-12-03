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

// ---------- ข้อ 1: prompt ที่เปลี่ยนตาม context ----------
// ถ้า context.language เป็น "en" ให้ system prompt สั่งตอบภาษาอังกฤษ 1 ประโยค ไม่งั้นตอบภาษาไทยสั้น ๆ 1 ประโยค
// แนวทาง: dynamicSystemPromptMiddleware<Context>((state, runtime) => string) — อ่าน runtime.context
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: agent เดียว ภาษาต่างกันตาม context ----------
// สร้าง agent (tools: [], มี contextSchema + middleware ข้อ 1) แล้ว invoke 2 ครั้ง
// ด้วย context { language: "th" } และ { language: "en" } พิมพ์คำตอบเทียบกัน
// แนวทาง: ส่ง { context } เป็น argument ที่ 2 ของ invoke
// 👉 เขียนโค้ดตรงนี้
