import { AIMessage, HumanMessage } from "@langchain/core/messages";
import type { BaseMessage } from "@langchain/core/messages";
import { createDeepAgent } from "deepagents";
import { todoListMiddleware } from "langchain";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 91: Deep Agents — filesystem + planning
 *
 * Deep Agents มี built-in tools:
 * - write_file / read_file / ls / glob / grep
 * - task (subagent)
 *
 * และเพิ่ม todoListMiddleware เพื่อให้ agent วางแผนงานได้
 *
 * ไฟล์อยู่บน virtual filesystem (StateBackend) ไม่ได้เขียนลงดิสก์จริง
 */

// ---------- ข้อ 1: deep agent + planning ----------
// สร้าง deep agent (tools: []) ที่ systemPrompt บอกให้ใช้ write_file เมื่อจดบันทึก และ read_file เมื่ออ่านไฟล์
// และเพิ่มความสามารถวางแผนงาน (write_todos)
// แนวทาง: option middleware: [todoListMiddleware()] — write_file/read_file มีให้ในตัวแล้ว
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: เขียนแล้วอ่านไฟล์ ----------
// ขอ "ช่วยเขียนไฟล์ /notes.md ว่า 'ซื้อนมและไข่' แล้วอ่านกลับมาให้ดูหน่อย"
// พิมพ์ชื่อ + args ของทุก tool call, จำนวน messages และคำตอบสุดท้าย
// แนวทาง: มอง result.messages เป็น BaseMessage[] แล้วใช้ AIMessage.isInstance(message)
// 👉 เขียนโค้ดตรงนี้
