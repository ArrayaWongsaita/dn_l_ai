import { HumanMessage } from "@langchain/core/messages";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";
import { buildDemoIndex, searchDemo } from "../../services/rag-demo.service.js";

/**
 * Lesson 87: RAG citations + faithfulness
 *
 * - บังคับให้คำตอบอ้างอิงแหล่งที่มา [1], [2]
 * - ตรวจ citation ว่ามีจริง
 * - ใช้ LLM-as-judge ตรวจว่าเนื้อหาที่ตอบ "supported by context" ไหม
 * - วัด context precision จาก labeled relevant ids
 */

const question = "ลาพักร้อนได้กี่วัน";
// chunk ที่ตอบเรื่องลาพักร้อนได้จริง: 1 (พนักงานใหม่) และ 7 (ครบ 1 ปี)
const relevantIds = new Set([1, 7]);

const db = await buildDemoIndex();
const matches = await searchDemo(db, question, 2);

const context = matches
  .map((match, index) => `[${index + 1}] (id=${match.rowid}) ${match.text}`)
  .join("\n");

const response = await llm.invoke([
  new HumanMessage(
    [
      "ตอบคำถามโดยใช้ข้อมูลต่อไปนี้เท่านั้น",
      "ต้องอ้างอิงแหล่งที่มาด้วย [1], [2] ท้ายประโยค",
      "",
      context,
      "",
      `คำถาม: ${question}`,
    ].join("\n"),
  ),
]);

const answer = response.text;
console.log("answer:", answer);
console.log("has citation:", /\[[12]\]/.test(answer));

const judgeSchema = z.object({
  faithful: z.boolean(),
  score: z.number().min(0).max(1),
  reason: z.string(),
});

const judge = llm.withStructuredOutput(judgeSchema);

const verdict = await judge.invoke([
  new HumanMessage(
    [
      "ตรวจว่าคำตอบนี้ถูกสนับสนุนโดย context หรือไม่",
      "ให้ score 0-1 และเหตุผลสั้น ๆ",
      "",
      "Context:",
      context,
      "",
      "Answer:",
      answer,
    ].join("\n"),
  ),
]);

console.log("\nfaithfulness:", verdict);

const retrievedIds = new Set(matches.map((match) => match.rowid));
const relevantRetrieved = [...retrievedIds].filter((id) =>
  relevantIds.has(id),
).length;

console.log(
  "context precision:",
  (relevantRetrieved / retrievedIds.size).toFixed(2),
);
console.log("retrieved ids:", [...retrievedIds]);

db.close();
