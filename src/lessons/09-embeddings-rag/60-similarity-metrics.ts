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

// ---------- ข้อ 1: เขียน metric เอง ----------
// เขียน dotProduct(a, b) และ euclideanDistance(a, b) สำหรับ number[] ความยาวเท่ากัน
// แนวทาง: dot = ผลรวมของ a[i] * b[i], L2 = รากที่สองของผลรวม (a[i] - b[i])²
// 👉 เขียนโค้ดตรงนี้

const sentences = [
  "ฉันชอบกินพิซซ่าและพาสต้า",
  "วันนี้ฝนตกหนักมาก",
  "แมวกำลังนอนหลับบนโซฟา",
  "ร้านอาหารอิตาเลียนเจ้านี้อร่อย",
];

const query = "ชอบอาหารอะไร";

// ---------- ข้อ 2: เทียบ 3 metric ----------
// embed query และทุกประโยคในครั้งเดียว แล้วพิมพ์ตาราง: ประโยค | cosine | dot | L2
// สังเกต: cosine สูง = ใกล้, L2 ต่ำ = ใกล้
// แนวทาง: cosineSimilarity มีให้แล้วใน embedding.service — destructure [queryVector, ...sentenceVectors]
// 👉 เขียนโค้ดตรงนี้
