import z from "zod";

/**
 * Tool: calculate
 *
 * แยกคำอธิบาย tool (ส่วนที่โมเดลเห็น) ไว้ที่ src/tools/
 * ส่วน implementation อยู่ใน src/services/calculator.service.ts
 */

export const calculatorArgsSchema = z.object({
  a: z.number().describe("ตัวเลขตัวตั้ง"),
  b: z.number().describe("ตัวเลขตัวดำเนินการ"),
  operator: z.enum(["+", "-", "*", "/"]).describe("เครื่องหมายคำนวณ"),
});

export type CalculatorArgs = z.infer<typeof calculatorArgsSchema>;

export const calculatorTool = {
  type: "function",
  function: {
    name: "calculate",
    description: "คำนวณเลขพื้นฐานระหว่างตัวเลข 2 จำนวน (บวก ลบ คูณ หาร)",
    parameters: { ...z.toJSONSchema(calculatorArgsSchema), $schema: undefined },
  },
};
