import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 38: LangGraph พื้นฐาน
 *
 * Graph = state + nodes + edges
 * - State: ข้อมูลที่แชร์กันทั้ง graph
 * - Node: ฟังก์ชันที่อ่าน state แล้วคืน partial update
 * - Edge: กำหนดว่า node ถัดไปคืออะไร
 */

// ---------- ข้อ 1: state ----------
// ประกาศ state ที่มี input (string) และ output (string)
// แนวทาง: new StateSchema({ ... }) ใช้ zod กำหนดชนิดของแต่ละ key
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: graph 1 node ----------
// สร้าง graph: START → "upper" → END โดย node "upper" แปลง input เป็นตัวพิมพ์ใหญ่ใส่ output แล้ว compile
// invoke ด้วย { input: "hello langgraph" } แล้วพิมพ์ผล
// แนวทาง: new StateGraph(State).addNode(...).addEdge(...).compile() — node คืนแค่ key ที่เปลี่ยน
// 👉 เขียนโค้ดตรงนี้
