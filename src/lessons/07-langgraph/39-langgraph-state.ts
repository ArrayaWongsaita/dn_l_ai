import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 39: State — partial update
 *
 * Node ไม่ต้องคืน state ทั้งก้อน แค่คืน key ที่เปลี่ยน
 * LangGraph จะ merge ให้ (ค่าเริ่มต้น = last-write-wins)
 *
 * default() ของ zod ใช้เป็นค่าเริ่มต้นของ channel
 */

// ---------- ข้อ 1: state ที่มีค่าเริ่มต้น ----------
// state มี count (เริ่ม 0) และ note (เริ่ม "")
// แนวทาง: .default(...) ของ zod ใช้เป็นค่าเริ่มต้นของ channel
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: partial update ----------
// graph: START → "increment" (count + 1) → "addNote" (note = "นับได้ N ครั้ง") → END
// invoke 2 ครั้ง: ไม่ส่ง count (ใช้ default) และส่ง count: 10 แล้วพิมพ์เทียบกัน
// แนวทาง: แต่ละ node คืนเฉพาะ key ที่ตัวเองเปลี่ยน LangGraph merge ให้ (last-write-wins)
// 👉 เขียนโค้ดตรงนี้
