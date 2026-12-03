import z from "zod";

export const envSchema = z.object({
  API_KEY: z.string(),
  LLM_MODEL: z.string(),
  BASE_URL: z.string(),
  EMBEDDING_MODEL: z.string(),
  EXPENSE_DATABASE_URL: z.string(),
  LANGGRAPH_DATABASE_URL: z.string(),
});
