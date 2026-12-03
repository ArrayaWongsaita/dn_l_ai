import { HumanMessage } from "@langchain/core/messages";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";
import { buildDemoIndex, searchDemo } from "../../services/rag-demo.service.js";

/**
 * Lesson 79: Query rewriting / multi-query
 *
 * คำถามของผู้ใช้อาจสั้นหรือกำกวม
 * ให้ LLM เขียนคำถามใหม่ 2-3 แบบ แล้วค้นทุกแบบ
 * จากนั้นรวมผลและตัด duplicate
 */

const question = "WFH ได้กี่วัน";

const rewriteSchema = z.object({
  queries: z.array(z.string()).min(1).max(3),
});

const rewriter = llm.withStructuredOutput(rewriteSchema);

const rewritten = await rewriter.invoke([
  new HumanMessage(
    [
      "เขียนคำถามค้นหาใหม่ 2-3 แบบ ที่ความหมายเหมือนเดิม",
      "ใช้ภาษาไทย และคงคำสำคัญไว้",
      "",
      `คำถามเดิม: ${question}`,
    ].join("\n"),
  ),
]);

console.log("queries:", rewritten.queries);

const db = await buildDemoIndex();
const seen = new Map<string, { text: string; source: string; distance: number }>();

for (const query of rewritten.queries) {
  const matches = await searchDemo(db, query, 3);

  for (const match of matches) {
    if (!seen.has(match.text)) {
      seen.set(match.text, {
        text: match.text,
        source: match.source,
        distance: match.distance,
      });
    }
  }
}

const merged = [...seen.values()]
  .sort((a, b) => a.distance - b.distance)
  .slice(0, 3);

console.log("\nmerged results:");
for (const item of merged) {
  console.log(`[${item.source}] ${item.distance.toFixed(3)} ${item.text}`);
}

db.close();
