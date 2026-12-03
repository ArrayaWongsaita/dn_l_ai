import { HumanMessage } from "@langchain/core/messages";
import { MemorySaver } from "@langchain/langgraph";
import { createAgent, tool } from "langchain";
import type { ToolRuntime } from "langchain";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 84: Agent custom state
 *
 * stateSchema = ข้อมูลที่ persist ไปกับ thread (เมื่อมี checkpointer)
 * ต่างจาก context ที่เป็น per-run
 *
 * tool อ่าน state ได้จาก runtime.state
 */

// ---------- ข้อ 1: custom state ----------
// state มี userId (เริ่ม "guest"), plan ("free" | "pro" เริ่ม "free"), conversationCount (เริ่ม 0)
// แนวทาง: z.object พร้อม .default() ทุก field
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: tool ที่อ่าน state ----------
// สร้าง tool "read_user_state" (ไม่มี argument) ที่คืน JSON ของทั้งสาม field จาก state
// แนวทาง: runtime: ToolRuntime<typeof stateSchema> — อ่าน runtime.state (ไม่ใช่ runtime.context)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: state ที่ persist ไปกับ thread ----------
// สร้าง agent (tool ข้อ 2 + stateSchema + MemorySaver)
// invoke ครั้งแรกส่ง userId "u-42", plan "pro", conversationCount 1 มาพร้อม messages
// invoke ครั้งที่สองใน thread เดิมโดยไม่ส่ง state ซ้ำ แล้วพิมพ์คำตอบทั้งสอง + state ที่บันทึก
// แนวทาง: option stateSchema ของ createAgent — custom state ใส่ใน object เดียวกับ messages
// 👉 เขียนโค้ดตรงนี้
