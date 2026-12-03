import z from "zod";
import { llmClient } from "../../configs/axios.config.js";
import { env } from "../../configs/env.config.js";

/**
 * Lesson 03: กำหนด output ของ LLM ให้เป็น JSON
 *
 * ต่อยอดจาก lesson 01:
 * 1. สั่งโมเดลด้วย response_format ให้ตอบเป็น JSON
 * 2. ตรวจสอบว่า JSON ที่ได้ "มีรูปร่างตามที่เราต้องการ" จริง ด้วย zod
 * 3. ทางเลือกที่แน่นกว่า: ส่ง json_schema ไปกับ request (strict mode)
 */

// ---------- 1) กำหนด schema = "สัญญา" ของ output ----------
// เราเป็นคนกำหนดว่า output ต้องมี field อะไร ชนิดไหน
const studentSchema = z.object({
  name: z.string(),
  age: z.number().int(),
  grade: z.number().min(0).max(4), // GPA 0.00 - 4.00
  subjects: z.array(z.string()),
});

type Student = z.infer<typeof studentSchema>;

// แปลง zod schema เป็น JSON Schema ไว้บอกโมเดล
// ($schema เป็น metadata ของ JSON Schema เอง ไม่ต้องส่งให้โมเดล)
const studentJsonSchema = { ...z.toJSONSchema(studentSchema), $schema: undefined };

const systemPrompt = [
  "คุณเป็นผู้ช่วยที่ตอบเป็น JSON เท่านั้น",
  "ห้ามใส่ markdown หรือข้อความอื่นนอก JSON",
  "ตอบเป็น object เดียวตาม JSON Schema นี้:",
  JSON.stringify(studentJsonSchema),
].join("\n");

// ---------- 2) เรียก LLM แบบ JSON mode ----------
async function askJson(prompt: string): Promise<unknown> {
  const response = await llmClient.post("/chat/completions", {
    model: env.LLM_MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt },
    ],
    temperature: 0, // ให้ผลคงที่ที่สุด เท่าที่โมเดลทำได้
    response_format: { type: "json_object" },
  });

  const content: string = response.data.choices[0].message.content;

  // JSON mode รับประกันแค่ว่า "parse ได้"
  // ไม่ได้รับประกันว่ามี field ครบ หรือชนิดข้อมูลถูก
  return JSON.parse(content);
}

// ---------- 3) parse แล้ว validate ด้วย zod ----------
const raw = await askJson("สร้างข้อมูลนักเรียนสมมติ 1 คน พร้อมเกรดและวิชาที่เรียน");
const parsed = studentSchema.safeParse(raw);

if (!parsed.success) {
  console.log("โมเดลตอบผิด schema:");
  console.log(z.prettifyError(parsed.error));
  process.exit(1);
}

const student: Student = parsed.data;
console.log("student", student);
console.log(`${student.name} อายุ ${student.age} ปี GPA ${student.grade}`);

// ---------- 4) ทางเลือกที่แน่นกว่า: json_schema + strict ----------
// แทนที่จะหวังว่าโมเดลจะทำตาม prompt เราแนบ schema ไปกับ request เลย
// ข้อดี: โมเดลถูกบังคับให้ได้ shape นี้ (strict ต้องมี required ครบ + additionalProperties: false)
const strictResponse = await llmClient.post("/chat/completions", {
  model: env.LLM_MODEL,
  messages: [
    { role: "user", content: "สร้างข้อมูลนักเรียนสมมติ 1 คน พร้อมเกรดและวิชาที่เรียน" },
  ],
  response_format: {
    type: "json_schema",
    json_schema: {
      name: "student",
      strict: true,
      schema: studentJsonSchema,
    },
  },
});

// อ่านค่าแบบไม่ต้อง safeParse แล้ว เพราะ strict mode รับประกัน shape ให้แล้ว
// แต่ยังควร parse() ไว้เป็น safety net เผื่อผู้ให้บริการไม่ทำตาม strict จริง
const strictStudent = studentSchema.parse(
  JSON.parse(strictResponse.data.choices[0].message.content),
);

console.log("strict student", strictStudent);
