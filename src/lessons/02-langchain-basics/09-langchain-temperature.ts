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

// ---------- ข้อ 1: เทียบผลที่ temperature ต่างกัน ----------
// ถาม prompt เดียวกันที่ temperature 0 และ 1.5 แล้วพิมพ์คำตอบของแต่ละค่า
// ลองรันซ้ำหลายครั้ง: temperature 0 มักได้ชื่อซ้ำเดิม, 1.5 ได้ชื่อหลากหลายขึ้น
// แนวทาง: createLlm({ temperature }) สร้างโมเดลใหม่ตามค่าที่ส่ง
// 👉 เขียนโค้ดตรงนี้
