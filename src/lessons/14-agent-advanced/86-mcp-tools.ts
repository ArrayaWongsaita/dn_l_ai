import { HumanMessage } from "@langchain/core/messages";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { createAgent, tool } from "langchain";
import * as z from "zod";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 86: MCP tools
 *
 * MCP (Model Context Protocol) ให้ server ประกาศ tools ผ่าน protocol มาตรฐาน
 * แล้ว client (เช่น agent) ดึงไปใช้ได้โดยไม่ต้อง hardcode implementation
 *
 * ตัวอย่าง:
 * - spawn MCP server ด้วย stdio
 * - listTools()
 * - wrap tool เป็น LangChain tool
 * - ให้ agent เรียกผ่าน MCP
 */

const transport = new StdioClientTransport({
  command: "pnpm",
  args: ["exec", "tsx", "src/mcp/math-server.ts"],
});

const client = new Client({
  name: "lesson-86-client",
  version: "1.0.0",
});

await client.connect(transport);

const { tools } = await client.listTools();
console.log("MCP tools:");
for (const item of tools) {
  console.log("-", item.name, "|", item.description);
}

// wrap MCP tool ตัวหนึ่งเป็น LangChain tool
const mcpAddTool = tool(
  async ({ a, b }) => {
    const result = await client.callTool({
      name: "add",
      arguments: { a, b },
    });

    return JSON.stringify(result.content);
  },
  {
    name: "mcp_add",
    description: "บวกเลขผ่าน MCP server",
    schema: z.object({ a: z.number(), b: z.number() }),
  },
);

const agent = createAgent({
  model: llm,
  tools: [mcpAddTool],
  systemPrompt: "ใช้ tool mcp_add เมื่อถูกขอให้บวกเลข",
});

const response = await agent.invoke({
  messages: [new HumanMessage("ช่วยบวก 128 กับ 372 ให้หน่อย")],
});

console.log("\nAI:", response.messages.at(-1)?.text);

await client.close();
