import z from "zod";

export const envSchema = z.object({
  API_KEY: z.string(),
  LLM_MODEL: z.string(),
  BASE_URL: z.string(),
  EMBEDDING_MODEL: z.string(),
  // ใช้เฉพาะบท Postgres checkpointer (23–24, 82) จึงไม่บังคับ
  LANGGRAPH_DATABASE_URL: z.string().optional(),
});
