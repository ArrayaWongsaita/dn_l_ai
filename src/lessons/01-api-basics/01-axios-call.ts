import axios from "axios";
import { env } from "../../configs/env.config.js";

/**
 * Lesson 01: เรียก Chat Completions API ด้วย axios ตรง ๆ
 *
 * lesson นี้เขียน axios ตรง ๆ เพื่อให้เห็นว่า request ประกอบด้วยอะไรบ้าง
 * (lesson 02 เป็นต้นไปใช้ instance กลางจาก src/configs/axios.config.ts)
 *
 * request หนึ่งครั้งมี 3 ส่วน:
 *   - URL:     `${env.BASE_URL}/chat/completions`
 *   - body:    { model, messages: [{ role, content }] }
 *   - headers: Authorization: Bearer <API_KEY>
 */

const question = "ทำไมท้องฟ้าถึงสีฟ้า ตอบเป็นภาษาไทย";

// ---------- ข้อ 1: ส่งคำถามไปให้โมเดล แล้วพิมพ์คำตอบ ----------
// ส่ง `question` เป็น message role "user" ไปที่ /chat/completions ด้วย model = env.LLM_MODEL
// แล้ว console.log ข้อความคำตอบของโมเดล
// แนวทาง: axios.post(url, body, { headers }) — คำตอบอยู่ใน response.data.choices[0].message.content
// 👉 เขียนโค้ดตรงนี้
