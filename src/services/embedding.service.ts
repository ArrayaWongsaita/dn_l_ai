import { llmClient } from "../configs/axios.config.js";
import { env } from "../configs/env.config.js";

/**
 * Embedding service กลาง
 *
 * ใช้ร่วมกันใน lesson 59–60 (embeddings + similarity)
 * และ lesson 63 เป็นต้นไป (sqlite-vec / semantic RAG)
 */
export async function embed(texts: string[]): Promise<number[][]> {
  const response = await llmClient.post("/embeddings", {
    model: env.EMBEDDING_MODEL,
    input: texts,
  });

  return response.data.data.map(
    (item: { embedding: number[] }) => item.embedding,
  );
}

/** cosine similarity: 1 = ทิศเดียวกัน, 0 = ไม่เกี่ยวข้อง */
export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i]! * b[i]!;
    normA += a[i]! * a[i]!;
    normB += b[i]! * b[i]!;
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}
