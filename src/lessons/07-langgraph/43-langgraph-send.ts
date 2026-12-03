import {
  END,
  ReducedValue,
  Send,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 43: Send — fan-out / map-reduce
 *
 * ปกติ edge ส่ง state เดียวกันให้ทุก node
 * Send ใช้เมื่อต้องเรียก node เดียวกัน "หลายครั้ง" ตามจำนวน item
 *
 * START → Send("worker", { topic }) หลายตัวพร้อมกัน
 * worker → คืนผลเข้ากับ reducer
 */

// ---------- ข้อ 1: state สำหรับ map-reduce ----------
// topics (array ของ string), topic (string ไม่บังคับ — ค่าที่ worker แต่ละตัวได้รับ)
// และ results ที่สะสมผลจากทุก worker
// แนวทาง: results ใช้ ReducedValue ที่ concat array
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: fan-out ด้วย Send ----------
// node "worker" คืน results: [`ประมวลผล ${topic}`]
// จาก START ให้ส่งไป worker 1 ครั้งต่อ 1 topic แล้ว worker → END
// invoke ด้วย topics ["แมว", "สุนัข", "นก"] แล้วพิมพ์ results (ต้องได้ 3 ตัว)
// แนวทาง: router ของ addConditionalEdges คืน array ของ new Send("worker", { topic })
// 👉 เขียนโค้ดตรงนี้
