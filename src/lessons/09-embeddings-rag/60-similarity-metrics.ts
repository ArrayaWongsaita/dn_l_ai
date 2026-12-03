import { cosineSimilarity, embed } from "../../services/embedding.service.js";

/**
 * Lesson 60: Distance metrics
 *
 * - cosine similarity : วัดมุมระหว่าง vector (นิยมกับข้อความ)
 * - dot product        : ขึ้นกับขนาดของ vector
 * - Euclidean (L2)     : วัดระยะทางตรง
 *
 * ถ้า vector ถูก normalize (ยาว = 1) แล้ว cosine = dot ทุกค่า
 * และการเรียงลำดับด้วย L2 ก็ได้ผลเดียวกัน (L2² = 2 − 2·cosine)
 */

function dotProduct(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i]! * b[i]!;
  return sum;
}

function euclideanDistance(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i]! - b[i]!;
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

const sentences = [
  "ฉันชอบกินพิซซ่าและพาสต้า",
  "วันนี้ฝนตกหนักมาก",
  "แมวกำลังนอนหลับบนโซฟา",
  "ร้านอาหารอิตาเลียนเจ้านี้อร่อย",
];

const query = "ชอบอาหารอะไร";
const [queryVector, ...sentenceVectors] = await embed([query, ...sentences]);

console.log("query:", query);
console.log("\nmetric          cosine    dot      L2");

sentences.forEach((sentence, index) => {
  const vector = sentenceVectors[index]!;
  const cosine = cosineSimilarity(queryVector!, vector);
  const dot = dotProduct(queryVector!, vector);
  const l2 = euclideanDistance(queryVector!, vector);

  console.log(
    `${sentence.padEnd(28).slice(0, 28)} ${cosine.toFixed(3)}    ${dot.toFixed(1)}   ${l2.toFixed(1)}`,
  );
});

// cosine สูง = ใกล้, L2 ต่ำ = ใกล้
