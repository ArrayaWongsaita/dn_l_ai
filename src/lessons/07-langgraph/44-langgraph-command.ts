import {
  Command,
  END,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 44: Command — update + goto ในจังหวะเดียว
 *
 * ปกติ node คืน state update แล้ว edge ตัดสินใจเส้นทาง
 * Command รวมสองอย่างไว้ใน node เดียว
 *
 * ต้องประกาศ ends ใน addNode เพื่อบอกว่า Command อาจไปที่ไหนได้
 */

const State = new StateSchema({
  value: z.number().default(0),
});

// ---------- ข้อ 1: update + goto ใน node เดียว ----------
// node "start" ตั้ง value = 1 แล้วกระโดดไป "finish" (ไม่ใช้ edge ธรรมดา)
// node "finish" เพิ่ม value อีก 10 แล้วไป END — invoke ด้วย value 0 ต้องได้ 11
// แนวทาง: node คืน new Command({ update, goto }) และต้องประกาศ { ends: [...] } ตอน addNode
// 👉 เขียนโค้ดตรงนี้
