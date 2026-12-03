import express from "express";
import type { AddressInfo } from "node:net";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 83: HTTP API + SSE (Express) — production hardening
 *
 * เพิ่มจากเวอร์ชันพื้นฐาน:
 * - Bearer token auth
 * - rate limit แบบ in-memory (ต่อ IP)
 * - request timeout + abort
 * - abort เมื่อ client ตัดการเชื่อมต่อ
 * - body size limit
 *
 * หมายเหตุ: rate limit ใน memory เหมาะกับ single instance
 * production ควรใช้ Redis/upstash และ auth ที่แข็งแรงกว่านี้
 */

const DEMO_API_TOKEN = process.env.DEMO_API_TOKEN ?? "dev-token";
const MAX_REQUESTS_PER_WINDOW = 1; // ตั้งต่ำเพื่อ demo
const WINDOW_MS = 60_000;
const REQUEST_TIMEOUT_MS = 30_000;

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));

// ---------- ข้อ 1: auth middleware ----------
// ทุก path ยกเว้น /health ต้องมี header "Authorization: Bearer <DEMO_API_TOKEN>" ไม่ตรงให้ตอบ 401 { error: "unauthorized" }
// แนวทาง: app.use((req, res, next) => ...) — อ่าน req.header("authorization") แล้วตัดคำว่า Bearer ออก
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: rate limit middleware (in-memory ต่อ IP) ----------
// ให้แต่ละ IP เรียกได้ไม่เกิน MAX_REQUESTS_PER_WINDOW ครั้งต่อ WINDOW_MS เกินให้ตอบ 429 { error: "rate limit exceeded" }
// แนวทาง: Map<ip, { count, resetAt }> — หมดหน้าต่างเวลาแล้วเริ่มนับใหม่
// 👉 เขียนโค้ดตรงนี้

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

// ---------- ข้อ 3: POST /chat แบบ SSE ----------
// - message ต้องเป็น string ที่ไม่ว่าง ไม่งั้นตอบ 400 { error: "message is required" }
// - ตั้ง header ของ SSE แล้ว stream คำตอบเป็น `data: {"text": "..."}\n\n` ทีละ chunk ปิดท้ายด้วย `data: [DONE]`
// - abort เมื่อเกิน REQUEST_TIMEOUT_MS หรือเมื่อ client ตัดการเชื่อมต่อ
// - error ให้ส่ง data: { error } (แยกกรณี abort/timeout กับ error อื่น) และ res.end() ทุกกรณี
// แนวทาง: AbortController + llm.stream(message, { signal }) — res.on("close", ...) ตรวจ !res.writableEnded
// 👉 เขียนโค้ดตรงนี้

// ---------- ตัวทดสอบ (ให้มาแล้ว) ----------
// เปิด server แล้วยิง 3 request: ไม่มี token (401), มี token (stream), ซ้ำทันที (429)
const server = app.listen(0, async () => {
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  console.log("server listening on", port);

  // 1) ไม่มี token → 401
  const unauthorized = await fetch(`${baseUrl}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "hello" }),
  });
  console.log("1) unauthorized:", unauthorized.status);

  // 2) มี token → stream ปกติ
  console.log("2) authorized stream:");
  const authorized = await fetch(`${baseUrl}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${DEMO_API_TOKEN}`,
    },
    body: JSON.stringify({ message: "เล่าเรื่องตลกสั้น ๆ 1 เรื่อง" }),
  });

  const reader = authorized.body!.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    process.stdout.write(decoder.decode(value, { stream: true }));
  }

  // 3) เรียกซ้ำทันที → 429
  const limited = await fetch(`${baseUrl}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${DEMO_API_TOKEN}`,
    },
    body: JSON.stringify({ message: "hello again" }),
  });
  console.log("\n3) rate limited:", limited.status);

  server.close();
  console.log("server closed");
});
