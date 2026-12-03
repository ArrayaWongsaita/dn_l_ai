import type { CalculatorArgs } from "../tools/calculator.tool.js";

/**
 * Implementation ของ tool calculate
 *
 * ใช้ switch ตรง ๆ ไม่ใช้ eval() เพราะ eval รันโค้ดอะไรก็ได้
 * (ถ้าอยากรองรับนิพจน์ซับซ้อน เช่น "(2 + 3) * 4" ต้องเขียน parser เอง
 *  หรือใช้ library อย่าง mathjs แทน)
 */
export function calculate({ a, b, operator }: CalculatorArgs) {
  switch (operator) {
    case "+":
      return { expression: `${a} + ${b}`, result: a + b };
    case "-":
      return { expression: `${a} - ${b}`, result: a - b };
    case "*":
      return { expression: `${a} * ${b}`, result: a * b };
    case "/":
      if (b === 0) {
        return { expression: `${a} / ${b}`, error: "หารด้วย 0 ไม่ได้" };
      }
      return { expression: `${a} / ${b}`, result: a / b };
  }
}
