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

// ---------- ข้อ 1: เชื่อมต่อ MCP server ----------
// spawn src/mcp/math-server.ts ผ่าน stdio (pnpm exec tsx ...) แล้ว connect ด้วย client ชื่อ "lesson-86-client"
// แนวทาง: new StdioClientTransport({ command, args }) และ new Client({ name, version }).connect(transport)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ดู tools ที่ server ประกาศ ----------
// พิมพ์ชื่อ + description ของทุก tool
// แนวทาง: client.listTools()
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: wrap MCP tool เป็น LangChain tool ----------
// สร้าง tool "mcp_add" (รับ a, b) ที่เรียก tool "add" ของ MCP server แล้วคืน JSON ของ content
// แนวทาง: client.callTool({ name, arguments })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 4: ให้ agent เรียกผ่าน MCP ----------
// สร้าง agent ที่มี mcp_add แล้วขอ "ช่วยบวก 128 กับ 372 ให้หน่อย" พิมพ์คำตอบแล้วปิด client
// แนวทาง: client.close() ตอนจบ ไม่งั้นโปรเซส server ค้าง
// 👉 เขียนโค้ดตรงนี้
