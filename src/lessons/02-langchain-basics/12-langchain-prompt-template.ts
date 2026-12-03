import { ChatPromptTemplate } from "@langchain/core/prompts";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 12: แม่แบบคำสั่งด้วย ChatPromptTemplate.fromMessages
 *
 * เทียบกับ lesson 11:
 * - 11 สร้าง SystemMessage/HumanMessage ตรง ๆ
 * - 12 ใช้ template + ตัวแปร {placeholder} แล้วให้ LangChain สร้าง message ให้
 *
 * ข้อดี: เปลี่ยน role/topic ได้โดยไม่ต้องเขียน message ใหม่
 */

// ---------- ข้อ 1: สร้าง template ----------
// template มี system "คุณเป็น {role} ตอบสั้น ๆ" และ human "อธิบาย {topic} ให้เข้าใจง่าย ๆ"
// แนวทาง: ChatPromptTemplate.fromMessages([[role, text], ...])
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ดูข้อความจริงที่ template สร้าง ----------
// เติม role = "ครูประถม", topic = "แรงโน้มถ่วง" แล้วพิมพ์ message ที่ได้
// แนวทาง: prompt.formatMessages({...})
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: ต่อ template เข้ากับโมเดลเป็น chain ----------
// invoke chain ด้วยตัวแปรชุดเดิม แล้วพิมพ์คำตอบ
// แนวทาง: prompt.pipe(llm)
// 👉 เขียนโค้ดตรงนี้
