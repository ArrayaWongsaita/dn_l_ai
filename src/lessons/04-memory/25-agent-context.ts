import { HumanMessage } from "@langchain/core/messages";
import { createAgent, tool } from "langchain";
import type { ToolRuntime } from "langchain";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 25: contextSchema + runtime.context
 *
 * context = ข้อมูลประกอบการเรียก "ครั้งนั้น" (per-run)
 * ไม่ได้เก็บใน history และไม่ปนกับ memory
 *
 * tool อ่าน context ได้ผ่าน ToolRuntime (typed)
 */

// ---------- ข้อ 1: schema ของ context ----------
// context มี userId (string) และ plan ("free" | "pro")
// แนวทาง: z.object + z.enum
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: tool ที่อ่าน context ----------
// สร้าง tool "get_user_profile" (ไม่มี argument) ที่คืน JSON ของ userId + plan จาก context
// แนวทาง: พารามิเตอร์ที่ 2 ของ tool function คือ runtime: ToolRuntime<unknown, typeof schema> — อ่าน runtime.context
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: ส่ง context ตอน invoke ----------
// สร้าง agent ที่มี tool ข้อ 2 แล้วถาม "ข้อมูลผู้ใช้ปัจจุบันคืออะไร" โดยส่ง context { userId: "u-123", plan: "pro" }
// แนวทาง: option contextSchema ของ createAgent และ { context } ใน argument ที่ 2 ของ invoke (ไม่ใช่ใน messages)
// 👉 เขียนโค้ดตรงนี้
