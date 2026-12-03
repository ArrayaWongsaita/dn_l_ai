import { HumanMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";
import { keywordScore } from "../../services/keyword.service.js";
import { buildRagPrompt, policyTexts } from "../../services/rag-demo.service.js";

/**
 * Lesson 65: RAG แบบ keyword (ยังไม่ใช้ embeddings)
 *
 * ขั้นตอน RAG พื้นฐาน:
 * 1. chunk เอกสาร (ใช้ policyTexts ที่แบ่งไว้แล้ว)
 * 2. ให้คะแนน chunk เทียบกับคำถาม
 * 3. หยิบ top-k
 * 4. ยัด context ให้โมเดลตอบ
 *
 * ภาษาไทยไม่มีช่องว่างระหว่างคำ → keywordScore ใช้ bigram (2 ตัวอักษร) ช่วยจับคำ
 * (ดู src/services/keyword.service.ts)
 */

const question = "ลาพักร้อนได้กี่วัน";

const top = policyTexts
  .map((chunk) => ({ chunk, score: keywordScore(question, chunk) }))
  .sort((a, b) => b.score - a.score)
  .slice(0, 2);

console.log("top chunks:");
for (const item of top) {
  console.log(item.score.toFixed(2), item.chunk);
}

const context = top
  .map((item, index) => `[${index + 1}] ${item.chunk}`)
  .join("\n");

const answer = await llm.invoke([
  new HumanMessage(buildRagPrompt(context, question)),
]);

console.log("\nAI:", answer.text);
