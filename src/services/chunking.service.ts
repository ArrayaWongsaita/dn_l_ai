export type TextChunk = {
  id: number;
  text: string;
  source: string;
};

/**
 * แบ่งเอกสารเป็น chunk ตามบรรทัด โดยพยายามไม่ตัดกลางประโยค
 * เก็บบรรทัดสุดท้ายของ chunk ก่อนหน้าเป็น overlap 1 บรรทัด
 */
export function chunkText(
  text: string,
  source: string,
  size = 140,
): TextChunk[] {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const pieces: string[] = [];
  let buffer: string[] = [];

  for (const line of lines) {
    const candidate = [...buffer, line].join("\n");

    if (candidate.length > size && buffer.length > 0) {
      pieces.push(buffer.join("\n"));
      buffer = [buffer[buffer.length - 1]!, line];
    } else {
      buffer.push(line);
    }
  }

  if (buffer.length > 0) pieces.push(buffer.join("\n"));

  return pieces.map((text, index) => ({
    id: index + 1,
    text,
    source,
  }));
}
