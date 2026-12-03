import { buildDemoIndex, searchDemo } from "../../services/rag-demo.service.js";

/**
 * Lesson 80: RAG evaluation — retrieval metrics
 *
 * วัดคุณภาพ "ตัวค้น" ก่อนวัดคำตอบ:
 * - Hit@1  : อันดับ 1 ถูกไหม
 * - Hit@3  : มีคำตอบใน top 3 ไหม
 * - MRR    : mean reciprocal rank ของคำตอบที่ถูก
 *
 * ต้องมี labeled dataset: question → chunk id ที่ถูกต้อง
 */

const dataset = [
  { question: "ลาพักร้อนได้กี่วัน", expectedId: 1 },
  { question: "ลาป่วยต้องแจ้งใคร", expectedId: 2 },
  { question: "ประกันสุขภาพเริ่มเมื่อไหร่", expectedId: 3 },
  { question: "WFH ได้กี่วันต่อสัปดาห์", expectedId: 5 },
  { question: "ทำงานจากบ้านได้กี่วันต่อสัปดาห์", expectedId: 5 },
  { question: "รหัสผ่านต้องยาวเท่าไหร่", expectedId: 6 },
];

const db = await buildDemoIndex();

let hitAt1 = 0;
let hitAt3 = 0;
let reciprocalRankSum = 0;

for (const item of dataset) {
  const matches = await searchDemo(db, item.question, 3);
  const ids = matches.map((match) => match.rowid);

  const rank = ids.indexOf(item.expectedId) + 1;

  if (rank === 1) hitAt1 += 1;
  if (rank > 0 && rank <= 3) hitAt3 += 1;
  if (rank > 0) reciprocalRankSum += 1 / rank;

  console.log(
    `${rank > 0 ? "PASS" : "MISS"} rank=${rank || "-"} "${item.question}"`,
  );
}

console.log("\n--- metrics ---");
console.log("Hit@1:", (hitAt1 / dataset.length).toFixed(2));
console.log("Hit@3:", (hitAt3 / dataset.length).toFixed(2));
console.log("MRR:", (reciprocalRankSum / dataset.length).toFixed(2));

db.close();
