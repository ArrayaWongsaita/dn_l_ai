import { HumanMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";
import { embed } from "../../services/embedding.service.js";
import { buildRagPrompt, policyTexts } from "../../services/rag-demo.service.js";
import {
  openVectorDb,
  replaceChunks,
  searchChunks,
} from "../../services/vector-store.service.js";

/**
 * Lesson 66: Semantic RAG ด้วย sqlite-vec
 *
 * ต่างจาก lesson 65:
 * - 65 ค้นด้วย keyword (bigram)
 * - 66 ค้นด้วย embeddings + sqlite-vec
 *
 * flow: embed chunks → เก็บ vec0 → embed query → KNN top-k → ตอบจาก context
 */

const question = "ลาพักร้อนได้กี่วัน";

// 1) embed เอกสารและเก็บลง sqlite-vec
const vectors = await embed(policyTexts);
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

// 2) embed คำถามแล้วค้นหา
const [queryVector] = await embed([question]);
const matches = searchChunks(db, queryVector!, 2);

console.log("top chunks:");
for (const match of matches) {
  console.log(match.distance.toFixed(4), match.text);
}

// 3) ตอบจาก context
const context = matches
  .map((match, index) => `[${index + 1}] ${match.text}`)
  .join("\n");

const answer = await llm.invoke([
  new HumanMessage(buildRagPrompt(context, question)),
]);

console.log("\nAI:", answer.text);

db.close();
