import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as z from "zod";

/**
 * MCP server ตัวอย่าง (stdio transport)
 *
 * ห้าม console.log ออก stdout เพราะจะไปรบกวน protocol
 * ใช้ console.error สำหรับ debug เท่านั้น
 */

const server = new McpServer({
  name: "ai-learn-math",
  version: "1.0.0",
});

server.registerTool(
  "add",
  {
    description: "บวกเลขสองจำนวน",
    inputSchema: { a: z.number(), b: z.number() },
  },
  async ({ a, b }) => ({
    content: [{ type: "text", text: String(a + b) }],
  }),
);

server.registerTool(
  "multiply",
  {
    description: "คูณเลขสองจำนวน",
    inputSchema: { a: z.number(), b: z.number() },
  },
  async ({ a, b }) => ({
    content: [{ type: "text", text: String(a * b) }],
  }),
);

await server.connect(new StdioServerTransport());
