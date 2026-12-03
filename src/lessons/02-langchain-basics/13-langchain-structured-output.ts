import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 13: Structured output
 *
 * เทียบกับ lesson 03:
 * - 03 เขียน JSON mode + JSON.parse + safeParse เอง
 * - 13 ใช้ withStructuredOutput() ให้ LangChain จัดการทั้งหมด
 *
 * ผลลัพธ์ที่ได้เป็น object ตาม zod schema พร้อม type ที่ถูกต้อง
 */

const studentSchema = z.object({
  name: z.string().describe("ชื่อนักเรียน"),
  age: z.number().int().describe("อายุ"),
  grade: z.number().min(0).max(4).describe("เกรดเฉลี่ย 0-4"),
  subjects: z.array(z.string()).describe("วิชาที่เรียน"),
});

const structuredLlm = llm.withStructuredOutput(studentSchema);

const student = await structuredLlm.invoke(
  "สร้างข้อมูลนักเรียนสมมติ 1 คน พร้อมเกรดและรายชื่อวิชา",
);

console.log(student);
console.log(`${student.name} อายุ ${student.age} ปี GPA ${student.grade}`);
