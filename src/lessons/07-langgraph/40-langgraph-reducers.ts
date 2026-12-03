import {
  END,
  MessagesValue,
  ReducedValue,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 40: Reducers
 *
 * ปกติ state key ใช้ last-write-wins
 * ถ้าต้องการ "สะสม" ค่า ต้องประกาศ reducer
 *
 * - MessagesValue  → reducer สำหรับ message list (append/update by id)
 * - ReducedValue   → reducer ที่เรากำหนดเอง
 */

// ---------- ข้อ 1: state ที่มี reducer ----------
// messages ใช้ reducer สำหรับ message list
// tags สะสมเป็น array ของ string — แต่ละ node ส่ง string มาตัวเดียว แล้วต่อท้ายของเดิม
// แนวทาง: MessagesValue และ new ReducedValue(schema, { inputSchema, reducer })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: สอง node เขียน key เดียวกัน ----------
// graph: START → "first" → "second" → END แต่ละ node ส่ง tags (ชื่อตัวเอง) + ai message 1 ข้อความ
// invoke ด้วย user message "hello" แล้วพิมพ์ tags (ต้องได้ ["first", "second"]) และจำนวน messages (3)
// แนวทาง: message ใช้รูป { role: "ai" as const, content }
// 👉 เขียนโค้ดตรงนี้
