import { createLlm } from "../../configs/langchain.config.js";

/**
 * Lesson 09: temperature — ควบคุมความแน่นอน vs ความสร้างสรรค์
 *
 *   temperature 0    → อยากได้ผลซ้ำเดิมที่สุด เหมาะกับงานที่ต้องแม่นยำ
 *   temperature สูง   → หลากหลาย/สร้างสรรค์ขึ้น แต่ควบคุมยากขึ้น
 *
 * ข้อควรรู้: temperature 0 ไม่ได้แปลว่าผลเหมือนเดิม 100%
 * เพราะผู้ให้บริการอาจมี floating point/batching ที่ทำให้ต่างเล็กน้อย
 *
 * โมเดล reasoning บางตัว (เช่น OpenAI o-series / gpt-5) รับแค่ค่า default
 * ถ้า LLM_MODEL เป็นโมเดลกลุ่มนี้ request ที่ตั้ง temperature อื่นจะได้ error 400
 */

const prompt = "ตั้งชื่อร้านกาแฟในเชียงใหม่ 3 ชื่อ สั้น ๆ ไม่ต้องอธิบาย";

// ลองคำถามเดียวกันที่อุณหภูมิต่างกัน แล้วเทียบผล
for (const temperature of [0, 1.5]) {
  const model = createLlm({ temperature });
  const response = await model.invoke(prompt);

  console.log(`\n--- temperature ${temperature} ---`);
  console.log(response.content);
}

// ลองรันซ้ำหลายครั้งจะเห็นชัดขึ้น:
// - temperature 0    → ชื่อมักซ้ำเดิมหรือใกล้เคียง
// - temperature 1.5  → ชื่อหลากหลายขึ้น
