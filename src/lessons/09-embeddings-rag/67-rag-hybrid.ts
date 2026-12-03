import { HumanMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";
import { embed } from "../../services/embedding.service.js";
import { keywordScore, rrf } from "../../services/keyword.service.js";
import { buildRagPrompt, policyTexts } from "../../services/rag-demo.service.js";
import {
  openVectorDb,
  replaceChunks,
  searchChunks,
} from "../../services/vector-store.service.js";

/**
 * Lesson 67: Hybrid RAG (keyword + vector + RRF)
 *
 * keyword เก่งกับคำเฉพาะ/รหัส/ชื่อ
 * vector เก่งกับ paraphrase/ความหมาย
 * รวมผลด้วย Reciprocal Rank Fusion (RRF):
 *
 *   score = Σ 1 / (k + rank)   (ดู rrf() ใน src/services/keyword.service.ts)
 */

const question = "WFH ได้กี่วัน";

// 1) vector search
const vectors = await embed(policyTexts);
const [queryVector] = await embed([question]);

const db = openVectorDb();
replaceChunks(
  db,
  policyTexts.map((text, index) => ({
    id: index + 1,
    text,
    source: "employee-handbook.md",
    category: "hr",
    vector: vectors[index]!,
  })),
);

const vectorRanking = searchChunks(db, queryVector!, 5).map((match) => match.text);

// 2) keyword search (chunk ที่ไม่ match เลยไม่ควรได้คะแนนอันดับใน RRF)
const keywordRanking = policyTexts
  .map((text) => ({ text, score: keywordScore(question, text) }))
  .filter((match) => match.score > 0)
  .sort((a, b) => b.score - a.score)
  .slice(0, 5)
  .map((match) => match.text);

// 3) รวมด้วย RRF
const top = rrf([vectorRanking, keywordRanking]).slice(0, 2);

console.log("vector top:", vectorRanking[0]);
console.log("keyword top:", keywordRanking[0]);
console.log("\nfused top:");
for (const [text, score] of top) {
  console.log(score.toFixed(4), text);
}

const context = top
  .map(([text], index) => `[${index + 1}] ${text}`)
  .join("\n");

const answer = await llm.invoke([
  new HumanMessage(buildRagPrompt(context, question)),
]);

console.log("\nAI:", answer.text);

db.close();
