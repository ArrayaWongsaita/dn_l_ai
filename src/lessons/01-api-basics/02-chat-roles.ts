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

// ---------- ข้อ 1: เขียนฟังก์ชัน chat ----------
// รับ messages แล้วคืนข้อความคำตอบของโมเดล (ใช้ temperature: 0)
// แนวทาง: llmClient.post("/chat/completions", { model, messages, ... }) — baseURL กับ header ตั้งไว้ให้แล้ว
// 👉 เขียนโค้ดตรงนี้ (async function chat(messages: Message[]): Promise<string>)

// ---------- ข้อ 2: system = กำหนดบุคลิก/กฎของผู้ช่วย ----------
// ถามคำถามเดียวกัน 2 ครั้ง แต่ใช้ system ต่างกัน (เช่น โจรสลัด กับ ครูประถม) แล้วพิมพ์เทียบกัน
// แนวทาง: ส่ง [{ role: "system", ... }, { role: "user", content: question }]
const question = "วันนี้มีอะไรน่าสนใจ";
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: assistant = few-shot ----------
// สั่งให้โมเดลแปลงประโยคเป็น JSON {"sentiment": "positive" | "negative", "text": "..."}
// โดยใส่ตัวอย่างคู่ user/assistant 1 คู่ก่อนประโยคจริง "วันนี้ฝนตกน่าเบื่อ"
// แนวทาง: message role "assistant" ที่ใส่ไว้ก่อน = บอกโมเดลว่าคำตอบที่ดีหน้าตาแบบไหน
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 4: เก็บประวัติ = โมเดลจำบริบทได้ ----------
// บอกโมเดลว่า "ฉันชื่อนนท์" แล้วถามต่อว่า "ฉันชื่ออะไร" ให้โมเดลตอบถูก
// แนวทาง: โมเดลไม่มีความจำระหว่าง request — push คำตอบแรกกลับเข้า messages ก่อนถามต่อ
// 👉 เขียนโค้ดตรงนี้
