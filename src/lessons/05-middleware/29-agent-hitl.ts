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

const hitlMiddleware = humanInTheLoopMiddleware({
  interruptOn: {
    send_email: {
      allowedDecisions: ["approve", "edit", "reject"],
      description: "⚠️ ต้องอนุมัติก่อนส่งอีเมล",
    },
  },
});

const agent = createAgent({
  model: llm,
  tools: [sendEmail],
  systemPrompt:
    "คุณเป็นผู้ช่วยภาษาไทย ใช้ tool send_email เมื่อถูกขอให้ส่งอีเมล ผู้ตรวจอาจแก้ไขผู้รับ/หัวข้อก่อนรันได้ ถ้าถูกแก้ให้รายงานผลตามที่รันจริงและไม่ต้องส่งซ้ำ",
  middleware: [hitlMiddleware],
  checkpointer: new MemorySaver(),
});

const config = { configurable: { thread_id: "hitl-demo-1" } };

// ---------- รอบที่ 1: agent หยุดรออนุมัติ ----------
const pending = await agent.invoke(
  {
    messages: [
      new HumanMessage("ส่งอีเมลถึง alice@example.com เรื่องนัดประชุมวันศุกร์"),
    ],
  },
  config,
);

console.log("interrupt:");
console.dir(pending.__interrupt__, { depth: null });

// ---------- รอบที่ 2: อนุมัติแล้วรันต่อ ----------
const resumed = await agent.invoke(
  new Command({ resume: { decisions: [{ type: "approve" }] } }),
  config,
);

console.log("\nfinal:", resumed.messages.at(-1)?.text);

// ---------- ตัวอย่าง edit: แก้ผู้รับก่อนส่ง ----------
const editConfig = { configurable: { thread_id: "hitl-demo-edit" } };

const pendingEdit = await agent.invoke(
  {
    messages: [
      new HumanMessage("ส่งอีเมลถึง alice@example.com เรื่องนัดประชุมวันศุกร์"),
    ],
  },
  editConfig,
);

console.log("\ninterrupt (edit):");
console.dir(pendingEdit.__interrupt__, { depth: null });

const edited = await agent.invoke(
  new Command({
    resume: {
      decisions: [
        {
          type: "edit",
          editedAction: {
            name: "send_email",
            args: {
              to: "bob@example.com",
              subject: "นัดประชุมวันศุกร์ (แก้ไขผู้รับ)",
            },
          },
        },
      ],
    },
  }),
  editConfig,
);

console.log("\nedited final:", edited.messages.at(-1)?.text);

// decision types ทั้งหมด: approve / edit / reject / respond
// respond ใช้กับ tool ประเภท "ถามผู้ใช้" ไม่ใช่ tool ที่มีผลข้างเคียง

// ---------- ตัวอย่าง respond: ให้คนตอบแทน tool ----------
const askUser = tool(
  async ({ question }) => `ไม่ได้ถูกเรียกจริง: ${question}`,
  {
    name: "ask_user",
    description: "ถามผู้ใช้เมื่อต้องการข้อมูลเพิ่มเติม",
    schema: z.object({ question: z.string() }),
  },
);

const respondMiddleware = humanInTheLoopMiddleware({
  interruptOn: {
    ask_user: { allowedDecisions: ["respond"] },
  },
});

const respondAgent = createAgent({
  model: llm,
  tools: [askUser],
  systemPrompt: "ใช้ ask_user เมื่อต้องถามข้อมูลจากผู้ใช้",
  middleware: [respondMiddleware],
  checkpointer: new MemorySaver(),
});

const respondConfig = { configurable: { thread_id: "hitl-demo-respond" } };

const pendingRespond = await respondAgent.invoke(
  {
    messages: [
      new HumanMessage("ช่วยถามผู้ใช้ว่าชอบสีอะไร โดยใช้ ask_user"),
    ],
  },
  respondConfig,
);

console.log("\ninterrupt (respond):");
console.dir(pendingRespond.__interrupt__, { depth: null });

const responded = await respondAgent.invoke(
  new Command({
    resume: {
      decisions: [{ type: "respond", message: "สีฟ้า" }],
    },
  }),
  respondConfig,
);

console.log("\nrespond final:", responded.messages.at(-1)?.text);
