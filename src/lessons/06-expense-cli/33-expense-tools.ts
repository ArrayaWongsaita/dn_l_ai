import {
  addExpenseTool,
  deleteExpenseTool,
  listExpensesTool,
  summarizeExpensesTool,
  updateExpenseTool,
} from "../../tools/expense.tool.js";

/**
 * Lesson 33: Expense CRUD tools
 *
 * ห่อ service เป็น LangChain tools
 * ทดสอบด้วย tool.invoke() ตรง ๆ ก่อนส่งให้ agent
 */

// ---------- ข้อ 1: เรียก tool ตรง ๆ ----------
// ทดสอบ tools ด้วย .invoke() ตามลำดับ แล้วพิมพ์ผลทุกขั้น:
//   1. เพิ่ม "ค่าแท็กซี่" 85 บาท หมวด travel
//   2. list 5 รายการ
//   3. แก้รายการที่เพิ่มเป็น 95 บาท
//   4. สรุปยอด
//   5. ลบรายการที่เพิ่ม
// แนวทาง: tool.invoke(args) — args ต้องตรงกับ schema ของแต่ละ tool (ดู src/tools/expense.tool.ts)
// 👉 เขียนโค้ดตรงนี้
