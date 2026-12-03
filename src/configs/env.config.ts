import "dotenv/config";
import { envSchema } from "../schemas/env.schema.js";
import z from "zod";

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.log(z.prettifyError(parsed.error));
  process.exit(1);
}

// หลังผ่าน if ด้านบน TypeScript จะ narrow ให้ `parsed` เป็น success เสมอ
// จึงได้ type ที่แน่นอน ไม่มีทางเป็น undefined
export const env = parsed.data;
