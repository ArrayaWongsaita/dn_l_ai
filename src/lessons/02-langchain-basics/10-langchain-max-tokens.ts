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

for (const maxTokens of [100, 2000]) {
  const response = await createLlm({ maxTokens }).invoke(prompt);

  console.log(`\n--- maxTokens ${maxTokens} ---`);
  console.log("content:", response.text || "(ว่าง)");
  console.log("finish_reason:", response.response_metadata.finish_reason);
  console.log("usage:", response.usage_metadata);
}

// สังเกต:
// - maxTokens 100  → reasoning กิน token ไปเกือบหมด → content ว่างหรือถูกตัดกลางคำ
// - maxTokens 2000 → คิดเสร็จแล้วยังเหลือ token ให้ตอบ → finish_reason = "stop"
