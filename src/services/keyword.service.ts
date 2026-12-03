/**
 * Keyword search แบบง่ายสำหรับภาษาไทย (lesson 65, 67, 77, 78)
 *
 * ภาษาไทยไม่มีช่องว่างระหว่างคำ → แตกเป็น bigram (ทีละ 2 ตัวอักษร)
 * แล้ววัดว่า bigram ของคำถามไปโผล่ใน chunk กี่ตัว
 */
export function bigrams(text: string): string[] {
  // \p{M} = สระบน/ล่าง + วรรณยุกต์ไทย (ถ้าไม่ใส่ "ลาพักร้อน" จะกลายเป็น "ลาพกรอน")
  const normalized = text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "");

  return Array.from(
    { length: Math.max(normalized.length - 1, 0) },
    (_, index) => normalized.slice(index, index + 2),
  );
}

/** สัดส่วน bigram ของคำถามที่พบใน chunk (0–1) */
export function keywordScore(query: string, chunk: string): number {
  const queryGrams = bigrams(query);
  const chunkGrams = new Set(bigrams(chunk));
  const matches = queryGrams.filter((gram) => chunkGrams.has(gram)).length;

  return matches / Math.max(queryGrams.length, 1);
}

/**
 * Reciprocal Rank Fusion: รวมหลาย ranking เป็นอันดับเดียว
 *   score(item) = Σ 1 / (k + rank)   (rank เริ่มที่ 1, k = 60 ตามงานวิจัยต้นฉบับ)
 * สนใจแค่ "อันดับ" ไม่สนคะแนนดิบ → รวม distance กับ keyword score ได้แม้คนละสเกล
 */
export function rrf<T>(rankings: T[][], k = 60): Array<[T, number]> {
  const scores = new Map<T, number>();

  for (const ranking of rankings) {
    ranking.forEach((item, index) => {
      scores.set(item, (scores.get(item) ?? 0) + 1 / (k + index + 1));
    });
  }

  return [...scores.entries()].sort((a, b) => b[1] - a[1]);
}
