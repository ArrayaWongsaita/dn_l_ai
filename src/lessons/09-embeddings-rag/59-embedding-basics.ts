import { embed } from "../../services/embedding.service.js";

/**
 * Lesson 59: Embeddings เบื้องต้น
 *
 * embedding = vector ของตัวเลขที่แทนความหมายของข้อความ
 * - ความยาวคงที่ตามโมเดล (mistral-embed = 1024 มิติ)
 * - ข้อความที่ความหมายใกล้กัน vector จะอยู่ใกล้กัน
 *
 * ใช้ embed() จาก embedding.service.ts (เรียก /embeddings)
 */

const texts = ["ฉันชอบกินพิซซ่า", "วันนี้ฝนตกหนักมาก"];
const vectors = await embed(texts);

console.log("จำนวนข้อความ:", texts.length);
console.log("dimensions:", vectors[0]!.length);
console.log(
  "ค่า 8 ตัวแรก:",
  vectors[0]!.slice(0, 8).map((value) => value.toFixed(4)),
);

texts.forEach((text, index) => {
  console.log(`\n[${index + 1}] ${text}`);
  console.log("vector length:", vectors[index]!.length);
});

// ค่าใช้จ่าย/เวลา: embed ครั้งเดียวแล้วเก็บ vector ไว้ใช้ซ้ำ
// อย่า embed เอกสารเดิมซ้ำทุกครั้งที่ค้นหา
