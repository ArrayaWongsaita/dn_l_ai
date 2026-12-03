import { tool } from "@langchain/core/tools";
import { calculate } from "../services/calculator.service.js";
import { calculatorArgsSchema } from "./calculator.tool.js";

/**
 * LangChain adapter ของ tool calculate
 *
 * ห่อ implementation เดิม (calculate) + zod schema เดิม
 * ให้กลายเป็น tool ที่ LangChain ใช้กับ bindTools() ได้
 */
export const calculateTool = tool(calculate, {
  name: "calculate",
  description: "คำนวณเลขพื้นฐานระหว่างตัวเลข 2 จำนวน (บวก ลบ คูณ หาร)",
  schema: calculatorArgsSchema,
});
