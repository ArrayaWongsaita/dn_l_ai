import { HumanMessage } from "@langchain/core/messages";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";
import { keywordScore } from "../../services/keyword.service.js";
import { demoChunks } from "../../services/rag-demo.service.js";

/**
 * Lesson 78: Reranking
 *
 * สมมติว่า retriever รอบแรกเป็น keyword (จัดอันดับหยาบ)
 * แล้วใช้ LLM อ่าน "คำถาม + chunk" พร้อมกันเพื่อจัดอันดับใหม่
 *
 * ในของจริงอาจใช้ cross-encoder model เป็น reranker
 */

const question = "WFH ได้กี่วัน";

const candidates = demoChunks
  .map((chunk) => ({
    id: chunk.id,
    text: chunk.text,
    score: keywordScore(question, chunk.text),
  }))
  .sort((a, b) => b.score - a.score)
  .slice(0, 5);

console.log("ก่อน rerank (keyword ranking):");
candidates.forEach((item, index) => {
  console.log(`${index + 1}. [${item.id}] ${item.text.slice(0, 60)}`);
});

const rerankSchema = z.object({
  ranking: z
    .array(z.number().int())
    .describe("id ของ candidate เรียงจากเกี่ยวข้องมากที่สุดไปน้อยที่สุด"),
});

const reranker = llm.withStructuredOutput(rerankSchema);

const verdict = await reranker.invoke([
  new HumanMessage(
    [
      "จัดอันดับ chunk ต่อไปนี้ตามความเกี่ยวข้องกับคำถาม",
      "ตอบเป็น id เรียงจากดีที่สุดไปแย่ที่สุด",
      "",
      `คำถาม: ${question}`,
      "",
      ...candidates.map((item) => `[${item.id}] ${item.text}`),
    ].join("\n"),
  ),
]);

console.log("\nหลัง rerank:");
verdict.ranking.forEach((id, index) => {
  const item = candidates.find((candidate) => candidate.id === id);
  if (item) console.log(`${index + 1}. [${id}] ${item.text.slice(0, 60)}`);
});
