import { keywordScore, rrf } from "../../services/keyword.service.js";
import { demoChunks, buildDemoIndex, searchDemo } from "../../services/rag-demo.service.js";

/**
 * Lesson 77: Hybrid search (vector + keyword + RRF)
 *
 * - vector เก่งเรื่องความหมาย/paraphrase
 * - keyword เก่งเรื่องคำเฉพาะ/ตัวเลข/รหัส
 *
 * รวมอันดับด้วย Reciprocal Rank Fusion (RRF):
 *   score = Σ 1 / (k + rank)   (ดู rrf() ใน src/services/keyword.service.ts)
 *
 * บทนี้โฟกัสที่ "การจัดอันดับ" ยังไม่เรียก LLM สร้างคำตอบ
 */

const question = "WFH ได้กี่วัน";

const db = await buildDemoIndex();
const vectorMatches = await searchDemo(db, question, 5);

const keywordMatches = demoChunks
  .map((chunk) => ({
    id: chunk.id,
    text: chunk.text,
    score: keywordScore(question, chunk.text),
  }))
  // chunk ที่ไม่ match เลยไม่ควรได้คะแนนอันดับใน RRF
  .filter((match) => match.score > 0)
  .sort((a, b) => b.score - a.score)
  .slice(0, 5);

console.log("vector ranking:");
vectorMatches.forEach((match, index) => {
  console.log(`${index + 1}. [${match.rowid}] ${match.text.slice(0, 60)}`);
});

console.log("\nkeyword ranking:");
keywordMatches.forEach((match, index) => {
  console.log(`${index + 1}. [${match.id}] score=${match.score.toFixed(2)} ${match.text.slice(0, 60)}`);
});

// รวมด้วย id ของ chunk (vector ใช้ rowid, keyword ใช้ id — ค่าเดียวกัน)
const top = rrf([
  vectorMatches.map((match) => match.rowid),
  keywordMatches.map((match) => match.id),
]).slice(0, 3);

console.log("\nRRF fused:");
for (const [id, score] of top) {
  const chunk = demoChunks.find((item) => item.id === id);
  console.log(`${score.toFixed(4)} [${id}] ${chunk?.text.slice(0, 60)}`);
}

db.close();
