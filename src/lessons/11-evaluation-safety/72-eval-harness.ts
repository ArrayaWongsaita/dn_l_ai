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
  // ตัวอย่าง 1 case — ข้อ 1 ให้เขียนเพิ่มต่อจากนี้
  {
    name: "2 + 3 = 5",
    run: () => {
      const result = calculate({ a: 2, b: 3, operator: "+" });
      assert.equal("result" in result ? result.result : result.error, 5);
    },
  },

  // ---------- ข้อ 1: เขียน eval cases เพิ่ม ----------
  // เพิ่ม case เหล่านี้:
  //   - "10 / 2 = 5"
  //   - "หารด้วย 0 ต้องได้ error"
  //   - "ปฏิเสธ amount ติดลบ" (expenseInputSchema กับ amountBaht: -10)
  //   - "รับ expense ที่ถูกต้อง" (title, amountBaht: 120, category: "food")
  // แนวทาง: calculate คืน { result } หรือ { error } — ใช้ "error" in result; schema ใช้ safeParse(...).success
  // 👉 เขียนโค้ดตรงนี้
];

// ---------- ข้อ 2: runner ----------
// รันทุก case: ผ่านพิมพ์ "PASS <name>" ไม่ผ่านพิมพ์ "FAIL <name>" + ข้อความ error และตั้ง exit code เป็น 1
// จบแล้วพิมพ์ "<ผ่าน>/<ทั้งหมด> passed"
// แนวทาง: try/catch รอบ testCase.run() และ process.exitCode = 1 (ไม่ต้อง exit ทันที ให้รันครบทุก case)
// 👉 เขียนโค้ดตรงนี้
