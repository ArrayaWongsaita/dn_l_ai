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

// ---------- ข้อ 1: กำหนด schema = "สัญญา" ของ output ----------
// สร้าง zod schema ของนักเรียน: name (string), age (int), grade (GPA 0–4), subjects (array ของ string)
// แล้วแปลงเป็น JSON Schema ไว้บอกโมเดล
// แนวทาง: z.object(...) และ z.toJSONSchema(...) — ตัด $schema ออก (ไม่ต้องส่งให้โมเดล)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: เรียก LLM แบบ JSON mode ----------
// เขียน askJson(prompt) ที่ใส่ system prompt (ตอบ JSON เท่านั้น + แนบ JSON Schema) แล้วคืนผลที่ JSON.parse แล้ว
// แนวทาง: response_format: { type: "json_object" } — รับประกันแค่ว่า parse ได้ ไม่ได้รับประกัน shape
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: parse แล้ว validate ด้วย zod ----------
// ขอ "ข้อมูลนักเรียนสมมติ 1 คน" ผ่าน askJson แล้วตรวจด้วย schema
// ถ้าผิด schema ให้พิมพ์ error ที่อ่านง่ายแล้วจบโปรแกรม ถ้าถูกให้พิมพ์ชื่อ อายุ GPA
// แนวทาง: schema.safeParse(...) และ z.prettifyError(...)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 4: ทางเลือกที่แน่นกว่า: json_schema + strict ----------
// ส่ง JSON Schema ไปกับ request เลย ให้โมเดลถูกบังคับ shape แล้ว parse() ไว้เป็น safety net
// แนวทาง: response_format: { type: "json_schema", json_schema: { name, strict: true, schema } }
// 👉 เขียนโค้ดตรงนี้
