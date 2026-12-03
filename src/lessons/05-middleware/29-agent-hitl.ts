import { HumanMessage } from "@langchain/core/messages";
import { Command, MemorySaver } from "@langchain/langgraph";
import { createAgent, humanInTheLoopMiddleware, tool } from "langchain";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 29: Human-in-the-loop (HITL)
 *
 * tool ที่มีผลข้างเคียง (ส่งอีเมล / ลบข้อมูล) ควรขออนุมัติก่อนรัน
 * humanInTheLoopMiddleware จะ pause agent แล้วคืน __interrupt__ ให้เรา
 *
 * flow:
 *   invoke → __interrupt__ → ตรวจสอบ → Command({ resume }) → agent ทำงานต่อ
 *
 * ต้องมี checkpointer เพื่อจำ state ตอน pause
 *
 * บทนี้ใช้ batched mode (decisions เรียงตาม actionRequests)
 * per-call mode + reject/edit ดู lesson 75
 */

const sendEmail = tool(
  async ({ to, subject }) => `sent email to ${to} (subject: ${subject})`,
  {
    name: "send_email",
    description: "ส่งอีเมลถึงผู้รับ",
    schema: z.object({
      to: z.string().describe("อีเมลผู้รับ"),
      subject: z.string().describe("หัวข้ออีเมล"),
    }),
  },
);

// ---------- ข้อ 1: ตั้งค่า HITL ให้ send_email ----------
// ให้ send_email ต้องขออนุมัติก่อน อนุญาต approve / edit / reject พร้อมคำอธิบาย
// แนวทาง: humanInTheLoopMiddleware({ interruptOn: { <tool name>: { allowedDecisions, description } } })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: agent ที่หยุดรออนุมัติ ----------
// สร้าง agent (sendEmail + middleware ข้อ 1) — ต้องมี checkpointer เพื่อจำ state ตอน pause
// แล้วขอ "ส่งอีเมลถึง alice@example.com เรื่องนัดประชุมวันศุกร์" พิมพ์ __interrupt__ ที่ได้
// แนวทาง: new MemorySaver() + thread_id — ผลที่หยุดอยู่ใน result.__interrupt__
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: approve แล้วรันต่อ ----------
// อนุมัติด้วย thread เดิม แล้วพิมพ์คำตอบสุดท้าย
// แนวทาง: agent.invoke(new Command({ resume: { decisions: [...] } }), config) — decisions เรียงตาม actionRequests
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 4: edit — แก้ผู้รับก่อนส่ง ----------
// ใช้ thread ใหม่ ขอส่งอีเมลเดิม แล้วตอบ interrupt ด้วยการแก้ to เป็น bob@example.com
// แนวทาง: decision { type: "edit", editedAction: { name, args } }
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 5: respond — ให้คนตอบแทน tool ----------
// สร้าง tool "ask_user" (รับ question) และ agent ตัวใหม่ที่ interrupt ask_user โดยอนุญาตแค่ "respond"
// ขอ "ช่วยถามผู้ใช้ว่าชอบสีอะไร โดยใช้ ask_user" แล้วตอบแทนผู้ใช้ว่า "สีฟ้า"
// แนวทาง: decision { type: "respond", message } — ใช้กับ tool ประเภท "ถามผู้ใช้" ไม่ใช่ tool ที่มีผลข้างเคียง
// 👉 เขียนโค้ดตรงนี้
