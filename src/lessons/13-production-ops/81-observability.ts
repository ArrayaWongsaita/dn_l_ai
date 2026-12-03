import { randomUUID } from "node:crypto";
import { HumanMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";
import { env } from "../../configs/env.config.js";

/**
 * Lesson 81: Observability — structured logs + metrics
 *
 * production ต้องรู้ว่าแต่ละ call ใช้เวลา/โทเคนเท่าไร
 * เริ่มจาก structured log + trace id แล้วสรุปเป็น metrics
 */

const traceId = randomUUID();

const metrics = {
  calls: 0,
  inputTokens: 0,
  outputTokens: 0,
  totalLatencyMs: 0,
};

async function loggedInvoke(message: string) {
  const startedAt = performance.now();
  const response = await llm.invoke([new HumanMessage(message)]);
  const latencyMs = Math.round(performance.now() - startedAt);
  const usage = response.usage_metadata;

  metrics.calls += 1;
  metrics.inputTokens += usage?.input_tokens ?? 0;
  metrics.outputTokens += usage?.output_tokens ?? 0;
  metrics.totalLatencyMs += latencyMs;

  console.log(
    JSON.stringify(
      {
        trace_id: traceId,
        timestamp: new Date().toISOString(),
        event: "llm_call",
        model: env.LLM_MODEL,
        latency_ms: latencyMs,
        input_tokens: usage?.input_tokens ?? null,
        output_tokens: usage?.output_tokens ?? null,
        total_tokens: usage?.total_tokens ?? null,
        prompt_preview: message.slice(0, 60),
      },
      null,
      2,
    ),
  );

  return response;
}

const first = await loggedInvoke("อธิบาย observability สั้น ๆ");
const second = await loggedInvoke("อธิบาย metrics สั้น ๆ");

console.log("\nAI 1:", first.text);
console.log("AI 2:", second.text);

console.log(
  "\nmetrics:",
  JSON.stringify(
    {
      trace_id: traceId,
      calls: metrics.calls,
      input_tokens: metrics.inputTokens,
      output_tokens: metrics.outputTokens,
      avg_latency_ms: Math.round(metrics.totalLatencyMs / metrics.calls),
    },
    null,
    2,
  ),
);

// production: ส่ง log ไป tracing provider (LangSmith/OTel) หรือคำนวณ cost
