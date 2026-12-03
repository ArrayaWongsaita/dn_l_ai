import { createLlm } from "../../configs/langchain.config.js";

/**
 * Lesson 10: จำกัดความยาวคำตอบด้วย maxTokens
 *
 * maxTokens = จำนวน token สูงสุดของ output (ไม่นับ input)
 *
 * จุดสำคัญ: โมเดลแบบ reasoning นับ reasoning tokens รวมใน budget นี้ด้วย
 * ถ้าตั้งน้อยเกินไป โมเดลอาจใช้ token หมดไปกับการ "คิด"
 * แล้วได้ content ว่าง ๆ กลับมา (finish_reason = "length")
 */

const prompt = "เขียนเรื่องสั้นเกี่ยวกับทะเล 1 ย่อหน้า";

// ---------- ข้อ 1: เทียบ maxTokens 100 กับ 2000 ----------
// ถาม prompt เดียวกันทั้ง 2 ค่า แล้วพิมพ์ content (ถ้าว่างให้พิมพ์ "(ว่าง)"), finish_reason และ usage
// สังเกตว่า maxTokens 100 อาจได้ content ว่าง/ถูกตัด และ finish_reason = "length"
// แนวทาง: finish_reason อยู่ใน response.response_metadata
// 👉 เขียนโค้ดตรงนี้
