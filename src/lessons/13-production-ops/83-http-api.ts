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

// ---------- auth ----------
app.use((req, res, next) => {
  if (req.path === "/health") return next();

  const token = req.header("authorization")?.replace(/^Bearer\s+/i, "");

  if (token !== DEMO_API_TOKEN) {
    res.status(401).json({ error: "unauthorized" });
    return;
  }

  next();
});

// ---------- rate limit ----------
const hits = new Map<string, { count: number; resetAt: number }>();

app.use((req, res, next) => {
  const key = req.ip ?? "unknown";
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    next();
    return;
  }

  if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
    res.status(429).json({ error: "rate limit exceeded" });
    return;
  }

  entry.count += 1;
  next();
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/chat", async (req, res) => {
  const message = req.body?.message;

  if (typeof message !== "string" || !message) {
    res.status(400).json({ error: "message is required" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  res.on("close", () => {
    if (!res.writableEnded) controller.abort();
  });

  try {
    for await (const chunk of await llm.stream(message, {
      signal: controller.signal,
    })) {
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
  } catch (error) {
    const aborted = controller.signal.aborted;
    console.error("generation failed:", error);
    res.write(
      `data: ${JSON.stringify({
        error: aborted ? "request aborted or timed out" : "generation failed",
      })}\n\n`,
    );
  } finally {
    clearTimeout(timeout);
    res.end();
  }
});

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
