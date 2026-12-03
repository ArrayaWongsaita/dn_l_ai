import { HumanMessage } from "@langchain/core/messages";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 73: LLM-as-judge
 *
 * คำตอบแบบปลายเปิดตรวจด้วย assert ไม่ได้
 * ใช้โมเดลอีกตัวให้คะแนนตาม rubric แล้ว parse เป็น object
 *
 * ข้อควรระวัง:
 * - judge ต้องมี rubric ชัดเจน
 * - อย่าใช้ judge ตัวเดียวกับผู้ตอบถ้าเป็นไปได้
 * - ควร calibrate กับคนเป็นระยะ
 */

const judgeSchema = z.object({
  score: z.number().min(1).max(5),
  reason: z.string(),
});

const judge = llm.withStructuredOutput(judgeSchema);

const cases = [
  {
    question: "2 + 2 เท่ากับเท่าไร",
    answer: "4",
  },
  {
    question: "เมืองหลวงของประเทศไทยคืออะไร",
    answer: "กรุงเทพมหานคร",
  },
];

for (const item of cases) {
  const verdict = await judge.invoke([
    new HumanMessage(
      [
        "ให้คะแนนคำตอบ 1-5 ตามความถูกต้องและชัดเจน",
        "ตอบเป็น JSON ตาม schema",
        "",
        `คำถาม: ${item.question}`,
        `คำตอบ: ${item.answer}`,
      ].join("\n"),
    ),
  ]);

  const pass = verdict.score >= 4;
  console.log(`${pass ? "PASS" : "FAIL"} score=${verdict.score}`);
  console.log("  reason:", verdict.reason);
}
