/**
 * Lesson 00: Setup — เช็คว่าเครื่องพร้อมเรียนหรือยัง
 *
 * Run: pnpm run 00
 *
 * ---------------------------------------------------------------
 * ติดตั้งทั้งหมด (ครั้งเดียว)
 * ---------------------------------------------------------------
 *   pnpm add axios dotenv zod
 *   pnpm add @langchain/core @langchain/openai
 *   pnpm add -D typescript tsx @types/node
 *
 * แยกตาม lesson:
 *   01–07  axios + dotenv + zod
 *   08–10  เพิ่ม @langchain/openai
 *   11–13  เพิ่ม @langchain/core
 *   14–16  เพิ่ม tool จาก @langchain/core/tools
 *
 * ยังไม่ต้องติดตั้ง (อนาคต):
 *   - createAgent            → pnpm add langchain @langchain/langgraph
 *   - Postgres checkpointer  → pnpm add @langchain/langgraph-checkpoint-postgres pg
 *   - embeddings             → ใช้ EMBEDDING_MODEL ใน .env ได้เลย (ไม่ต้องติดตั้งเพิ่ม)
 *     ทางเลือก local         → ollama pull nomic-embed-text
 *
 * ---------------------------------------------------------------
 * .env ที่ต้องมี
 * ---------------------------------------------------------------
 *   API_KEY=...
 *   BASE_URL=https://...        (OpenAI-compatible endpoint)
 *   LLM_MODEL=...
 *   EMBEDDING_MODEL=...         (ใช้กับ endpoint /embeddings)
 *   EXPENSE_DATABASE_URL=...    (SQLite ของ Expense CLI, lesson 31+)
 *   LANGGRAPH_DATABASE_URL=...  (Postgres checkpointer, lesson 23–24, 82)
 */

import "dotenv/config";

let ok = true;

// ---------- 1) ตรวจ .env ----------
console.log("--- environment ---");
for (const key of [
  "API_KEY",
  "BASE_URL",
  "LLM_MODEL",
  "EMBEDDING_MODEL",
  "EXPENSE_DATABASE_URL",
  "LANGGRAPH_DATABASE_URL",
]) {
  if (process.env[key]) {
    console.log(`✅ ${key}`);
  } else {
    console.log(`❌ ${key} — ยังไม่ได้ตั้งค่าใน .env`);
    ok = false;
  }
}

// ---------- 2) ตรวจ package ที่ lesson ต้องใช้ ----------
console.log("\n--- packages ---");
for (const name of [
  "axios",
  "zod",
  "@langchain/core",
  "@langchain/openai",
  "langchain",
  "@langchain/langgraph",
  "@langchain/langgraph-checkpoint-postgres",
  "pg",
  "@prisma/client",
  "@prisma/adapter-better-sqlite3",
  "sqlite-vec",
  "better-sqlite3",
  "express",
  "deepagents",
  "@modelcontextprotocol/sdk",
]) {
  // บาง package ไม่มี entry หลัก ต้อง import ผ่าน subpath
  const entry: Record<string, string> = {
    "@modelcontextprotocol/sdk": "@modelcontextprotocol/sdk/client/index.js",
    // Prisma 7 (generator "prisma-client") ใช้ client ที่ generate ไว้ใน generated/
    // ตัว @prisma/client เหลือแค่ runtime
    "@prisma/client": "@prisma/client/runtime/client",
  };

  try {
    await import(entry[name] ?? name);
    console.log(`✅ ${name}`);
  } catch {
    console.log(`❌ ${name} — รัน: pnpm add ${name}`);
    ok = false;
  }
}

if (!ok) {
  console.log("\nยังไม่พร้อม — แก้ตามรายการด้านบนแล้วรันใหม่อีกครั้ง");
  process.exit(1);
}

console.log("\nพร้อมเรียน 🎉");
