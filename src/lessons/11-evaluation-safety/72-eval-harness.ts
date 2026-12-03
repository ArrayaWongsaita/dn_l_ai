import assert from "node:assert/strict";
import { calculate } from "../../services/calculator.service.js";
import { expenseInputSchema } from "../../services/expense.service.js";

/**
 * Lesson 72: Eval harness แบบ local
 *
 * ไม่ต้องใช้ LangSmith ก็ทดสอบ regression ได้
 * - deterministic tests → assert
 * - LLM output → ใช้ LLM-as-judge (lesson 73)
 *
 * รันแล้ว exit code 1 ถ้ามี case ไหน fail
 */

type EvalCase = {
  name: string;
  run: () => void;
};

const cases: EvalCase[] = [
  {
    name: "2 + 3 = 5",
    run: () => {
      const result = calculate({ a: 2, b: 3, operator: "+" });
      assert.equal("result" in result ? result.result : result.error, 5);
    },
  },
  {
    name: "10 / 2 = 5",
    run: () => {
      const result = calculate({ a: 10, b: 2, operator: "/" });
      assert.equal("result" in result ? result.result : result.error, 5);
    },
  },
  {
    name: "หารด้วย 0 ต้องได้ error",
    run: () => {
      const result = calculate({ a: 10, b: 0, operator: "/" });
      assert.equal("error" in result, true);
    },
  },
  {
    name: "ปฏิเสธ amount ติดลบ",
    run: () => {
      const result = expenseInputSchema.safeParse({
        title: "ค่าอาหาร",
        amountBaht: -10,
      });
      assert.equal(result.success, false);
    },
  },
  {
    name: "รับ expense ที่ถูกต้อง",
    run: () => {
      const result = expenseInputSchema.safeParse({
        title: "ค่าอาหาร",
        amountBaht: 120,
        category: "food",
      });
      assert.equal(result.success, true);
    },
  },
];

let passed = 0;

for (const testCase of cases) {
  try {
    testCase.run();
    passed += 1;
    console.log("PASS", testCase.name);
  } catch (error) {
    console.log("FAIL", testCase.name);
    console.log("     ", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

console.log(`\n${passed}/${cases.length} passed`);
