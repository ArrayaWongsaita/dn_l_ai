import {
  END,
  MemorySaver,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 58: Fault tolerance — retryPolicy
 *
 * Node ที่ล้มเหลวชั่วคราวสามารถ retry ได้โดยไม่ต้องเขียน try/catch เอง
 * กำหนด retryPolicy ตอน addNode
 *
 * ฟิลด์สำคัญ:
 * - maxAttempts   จำนวนครั้งสูงสุด (รวมครั้งแรก)
 * - initialInterval / backoffFactor / maxInterval
 * - retryOn       เงื่อนไขว่าจะ retry error ไหน
 */

let attempts = 0;

const State = new StateSchema({
  value: z.number().default(0),
});

// ---------- ข้อ 1: node ที่ retry ตัวเอง ----------
// node "flaky" เพิ่ม attempts ทุกครั้ง throw error 2 ครั้งแรก แล้วครั้งที่ 3 คืน value: 42
// ตั้ง retry ได้สูงสุด 3 ครั้ง (รวมครั้งแรก) เริ่มรอ 20ms ทวีคูณ 2 ปิด jitter
// เก็บ builder (ยังไม่ compile) ไว้ใช้ในข้อ 3
// แนวทาง: option ที่ 3 ของ addNode: { retryPolicy: { maxAttempts, initialInterval, backoffFactor, jitter } }
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: invoke ----------
// compile แบบไม่มี checkpointer แล้ว invoke พิมพ์ result และ attempts (ต้องเป็น 3)
// แนวทาง: ไม่ต้องเขียน try/catch เอง
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: durability ----------
// compile builder อีกครั้งพร้อม MemorySaver แล้ว invoke ด้วย durability "sync"
// พิมพ์ผล และนับจำนวน checkpoint ที่บันทึก
//   "exit"  → เขียนครั้งเดียวตอนจบ (เร็วสุด แต่ resume กลางทางไม่ได้)
//   "async" → เขียนแบบไม่รอ (ค่าเริ่มต้น)
//   "sync"  → รอเขียนเสร็จก่อนเริ่ม step ถัดไป (ปลอดภัยสุด)
// แนวทาง: invoke({}, { ...config, durability: "sync" }) แล้วนับด้วย getStateHistory
// 👉 เขียนโค้ดตรงนี้
