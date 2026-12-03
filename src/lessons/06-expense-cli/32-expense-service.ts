import {
  addExpense,
  deleteExpense,
  listExpenses,
  summarizeExpenses,
  updateExpense,
} from "../../services/expense.service.js";

/**
 * Lesson 32: Expense service — CRUD ครบชุด
 *
 * ทดสอบ service ตรง ๆ ก่อนเอาไปห่อเป็น tool
 * - addExpense
 * - listExpenses
 * - updateExpense
 * - deleteExpense
 * - summarizeExpenses
 */

// ---------- ข้อ 1: CRUD ผ่าน service ----------
// ใช้ฟังก์ชันจาก expense.service ทำตามลำดับ แล้วพิมพ์ผลทุกขั้น:
//   1. เพิ่ม "ข้าวผัด" 120 บาท หมวด food
//   2. แก้ราคารายการนั้นเป็น 150 บาท
//   3. ดึงรายการล่าสุด 5 รายการ
//   4. สรุปยอดรวม
//   5. ลบรายการที่เพิ่มในขั้น 1
// แนวทาง: service รับจำนวนเงินเป็นบาท (amountBaht) แล้วแปลงเป็นสตางค์ให้เอง — ดูชื่อฟังก์ชันจาก import ด้านบน
// 👉 เขียนโค้ดตรงนี้
