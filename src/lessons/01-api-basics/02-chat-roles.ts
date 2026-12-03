import { llmClient } from "../../configs/axios.config.js";
import { env } from "../../configs/env.config.js";

/**
 * Lesson 02: role ของ message ใน Chat Completions API
 *
 * สิ่งที่ API นี้รับจริง ๆ คือ "บทสนทนา" (array ของ message)
 * แต่ละ message มี role บอกว่า "ใครพูด" ซึ่งมีผลกับคำตอบมาก
 *
 *  role      | ใครพูด                 | ใช้ทำอะไร
 *  ----------|------------------------|---------------------------------------------
 *  system    | ผู้ควบคุม               | กำหนดกฎ บุคลิก รูปแบบคำตอบ (มีผลทั้งบทสนทนา)
 *  user      | ผู้ใช้                  | คำถาม/คำสั่ง
 *  assistant | โมเดล                   | คำตอบของโมเดล + ใช้เป็น few-shot example/ประวัติสนทนา
 *  tool      | ผลลัพธ์จากเครื่องมือ      | ส่งผล function calling กลับให้โมเดล (lesson ถัด ๆ ไป)
 */

type Role = "system" | "user" | "assistant" | "tool";

type Message = {
  role: Role;
  content: string;
};

async function chat(messages: Message[]): Promise<string> {
  const response = await llmClient.post("/chat/completions", {
    model: env.LLM_MODEL,
    messages,
    temperature: 0,
  });

  return response.data.choices[0].message.content;
}

// ---------- 1) system = กำหนดบุคลิก/กฎของผู้ช่วย ----------
// คำถามเดียวกัน แต่ system ต่างกัน ได้คำตอบคนละแบบ
const question = "วันนี้มีอะไรน่าสนใจ";

const asPirate = await chat([
  { role: "system", content: "คุณเป็นโจรสลัด ตอบสั้น ๆ ด้วยน้ำเสียงโจรสลัด" },
  { role: "user", content: question },
]);

const asTeacher = await chat([
  { role: "system", content: "คุณเป็นครูประถม ตอบสั้น ๆ ด้วยภาษาง่าย ๆ ที่เด็กเข้าใจ" },
  { role: "user", content: question },
]);

console.log(" pirate:", asPirate);
console.log("teacher:", asTeacher);

// ---------- 2) assistant = คำตอบของโมเดล / ใช้เป็น few-shot ----------
// ใส่ assistant ก่อนหน้า = บอกโมเดลว่า "คำตอบที่ดีควรหน้าตาแบบนี้"
// เทคนิคนี้เรียกว่า few-shot prompting
const fewShot = await chat([
  {
    role: "system",
    content: 'แปลงประโยคเป็น JSON {"sentiment": "positive" | "negative", "text": "..."} เท่านั้น',
  },
  { role: "user", content: "ฉันชอบข้าวผัดมาก" },
  { role: "assistant", content: '{"sentiment":"positive","text":"ฉันชอบข้าวผัดมาก"}' },
  { role: "user", content: "วันนี้ฝนตกน่าเบื่อ" },
]);

console.log("few-shot:", fewShot);

// ---------- 3) เก็บประวัติ = โมเดลจำบริบทได้ ----------
// โมเดลไม่มีความจำระหว่าง request
// ทุกครั้งที่เรียก ต้องส่งประวัติบทสนทนาทั้งหมดไปด้วย
const messages: Message[] = [
  { role: "system", content: "ตอบสั้น ๆ" },
  { role: "user", content: "ฉันชื่อนนท์" },
];

const firstReply = await chat(messages);
console.log("assistant:", firstReply);

// เก็บคำตอบของโมเดลกลับเข้า history แล้วถามต่อ
messages.push({ role: "assistant", content: firstReply });
messages.push({ role: "user", content: "ฉันชื่ออะไร" });

const secondReply = await chat(messages);
console.log("assistant:", secondReply);
