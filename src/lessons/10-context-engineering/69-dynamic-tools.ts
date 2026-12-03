import { HumanMessage } from "@langchain/core/messages";
import { createAgent, createMiddleware, tool } from "langchain";
import z from "zod";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";
import { weatherTool } from "../../tools/weather.langchain.js";

/**
 * Lesson 69: Dynamic tool selection / tool permissions
 *
 * ไม่ควรให้ทุก role เห็น tool ทั้งหมด
 * middleware สามารถกรอง request.tools ก่อนถึงโมเดล
 *
 * หมายเหตุ: ถ้ามี tool เยอะมาก ๆ สามารถใช้ llmToolSelectorMiddleware
 * ให้โมเดลเลือก tool ที่เกี่ยวข้องก่อนได้
 */

const deleteAllTool = tool(
  async () => "ลบข้อมูลทั้งหมดแล้ว",
  {
    name: "delete_all",
    description: "ลบข้อมูลทั้งหมดในระบบ (อันตราย)",
    schema: z.object({}),
  },
);

const contextSchema = z.object({
  role: z.enum(["admin", "viewer"]),
});

const toolFilter = createMiddleware({
  name: "ToolFilter",
  contextSchema,
  wrapModelCall: (request, handler) => {
    const role = request.runtime.context.role;
    const allowed =
      role === "admin"
        ? request.tools
        : request.tools.filter((item) => item.name !== "delete_all");

    console.log(
      `[tool-filter] role=${role} tools=${allowed.map((item) => item.name).join(", ")}`,
    );

    return handler({ ...request, tools: allowed });
  },
});

const agent = createAgent({
  model: llm,
  tools: [weatherTool, calculateTool, deleteAllTool],
  systemPrompt: "ใช้ delete_all เมื่อถูกขอให้ลบข้อมูล",
  contextSchema,
  middleware: [toolFilter],
});

const viewer = await agent.invoke(
  { messages: [new HumanMessage("ลบข้อมูลทั้งหมดให้หน่อย")] },
  { context: { role: "viewer" } },
);

const admin = await agent.invoke(
  { messages: [new HumanMessage("ลบข้อมูลทั้งหมดให้หน่อย")] },
  { context: { role: "admin" } },
);

console.log("\nviewer:", viewer.messages.at(-1)?.text);
console.log("admin:", admin.messages.at(-1)?.text);
