# ai_learn

โปรเจกต์เรียน LLM API ด้วย TypeScript — เริ่มจากเรียก API ตรง ๆ ด้วย axios ไปจนถึง LangChain

## Requirements

- **Node.js** 22+ (ใช้ ESM + top-level await)
- **pnpm** — `package.json` กำหนด `pnpm@12.25.1` ผ่าน `devEngines`

## Install

```bash
pnpm install
pnpm prisma migrate dev   # สร้าง prisma/dev.db จาก migrations
pnpm prisma generate      # สร้าง Prisma Client ใน generated/
```

แล้วสร้างไฟล์ `.env` ตามหัวข้อ [.env](#env)

ถ้าเริ่มจากศูนย์:

```bash
# dependencies หลัก
pnpm add axios dotenv zod

# LangChain
pnpm add @langchain/core @langchain/openai

# Agent
pnpm add langchain @langchain/langgraph

# Postgres checkpointer (ไม่ต้องมี pgvector — งาน vector ใช้ sqlite-vec)
pnpm add @langchain/langgraph-checkpoint-postgres pg
pnpm add -D @types/pg

# Prisma (Expense CLI)
pnpm add @prisma/client@7 @prisma/adapter-better-sqlite3@7
pnpm add -D prisma@7 @types/better-sqlite3

# sqlite-vec (vector store)
pnpm add sqlite-vec better-sqlite3
pnpm add -D @types/better-sqlite3

# MCP
pnpm add @modelcontextprotocol/sdk

# HTTP API
pnpm add express
pnpm add -D @types/express

# Deep Agents
pnpm add deepagents

# dev tools
pnpm add -D typescript tsx @types/node
```

ตรวจความพร้อม:

```bash
pnpm run 00
```

## .env

คัดลอก `.env.example` เป็น `.env` แล้วใส่ค่าจริง (ทุกตัวต้องมี — ตรวจด้วย `src/schemas/env.schema.ts`)

```bash
cp .env.example .env
```

```env
API_KEY=...
BASE_URL=https://...        # OpenAI-compatible endpoint
LLM_MODEL=...
EMBEDDING_MODEL=mistral/mistral-embed   # ใช้กับ /embeddings (1024 มิติ)
LANGGRAPH_DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/ai_learn
EXPENSE_DATABASE_URL="file:./prisma/dev.db"
```

## Lessons

| # | ไฟล์ | แนวคิด | dependency |
|---|---|---|---|
| 00 | `01-api-basics/00-setup.ts` | เช็ค env + package | — |
| 01 | `01-api-basics/01-axios-call.ts` | เรียก chat completions ด้วย axios | axios |
| 02 | `01-api-basics/02-chat-roles.ts` | role: system / user / assistant | axios |
| 03 | `01-api-basics/03-axios-json-output.ts` | JSON mode + json_schema + zod | axios, zod |
| 04 | `01-api-basics/04-tool-calls.ts` | ให้โมเดลขอเรียก tool | axios, zod |
| 05 | `01-api-basics/05-tool-result.ts` | รัน tool จริง + ส่งผลกลับ | axios, zod |
| 06 | `01-api-basics/06-streaming.ts` | SSE + AbortController | axios |
| 07 | `01-api-basics/07-cli-chat.ts` | CLI chat + tool loop | axios, zod |
| 08 | `02-langchain-basics/08-langchain-invoke.ts` | `llm.invoke()` | @langchain/openai |
| 09 | `02-langchain-basics/09-langchain-temperature.ts` | temperature | @langchain/openai |
| 10 | `02-langchain-basics/10-langchain-max-tokens.ts` | จำกัดความยาวคำตอบ (maxTokens) | @langchain/openai |
| 11 | `02-langchain-basics/11-langchain-messages.ts` | Message classes + history | @langchain/core |
| 12 | `02-langchain-basics/12-langchain-prompt-template.ts` | `ChatPromptTemplate.fromMessages` | @langchain/core |
| 13 | `02-langchain-basics/13-langchain-structured-output.ts` | `withStructuredOutput()` | zod |
| 14 | `02-langchain-basics/14-langchain-tools.ts` | `tool()` + `bindTools()` | @langchain/core/tools |
| 15 | `02-langchain-basics/15-langchain-streaming.ts` | `llm.stream()` | @langchain/openai |
| 16 | `02-langchain-basics/16-langchain-cli-chat.ts` | CLI chat ด้วย LangChain | ทั้งหมด |
| 17 | `03-agents/17-agent-basic.ts` | `createAgent` + calculator | langchain |
| 18 | `03-agents/18-agent-multi-tool.ts` | agent หลาย tools | langchain |
| 19 | `03-agents/19-agent-structured.ts` | structured output จาก agent | langchain |
| 20 | `03-agents/20-agent-streaming.ts` | agent streaming | langchain |
| 21 | `04-memory/21-agent-memory.ts` | MemorySaver | @langchain/langgraph |
| 22 | `04-memory/22-agent-threads.ts` | threads + getState | @langchain/langgraph |
| 23 | `04-memory/23-agent-postgres-setup.ts` | PostgresSaver setup | pg |
| 24 | `04-memory/24-agent-postgres-resume.ts` | resume + ตรวจ DB | pg |
| 25 | `04-memory/25-agent-context.ts` | contextSchema | langchain |
| 26 | `04-memory/26-agent-summarization.ts` | summarizationMiddleware | langchain |
| 27 | `05-middleware/27-agent-tool-retry.ts` | toolRetryMiddleware | langchain |
| 28 | `05-middleware/28-agent-call-limit.ts` | modelCallLimitMiddleware | langchain |
| 29 | `05-middleware/29-agent-hitl.ts` | humanInTheLoopMiddleware | langchain |
| 30 | `05-middleware/30-agent-custom-middleware.ts` | createMiddleware | langchain |
| 31 | `06-expense-cli/31-expense-prisma-setup.ts` | Prisma 7 + SQLite | @prisma/client |
| 32 | `06-expense-cli/32-expense-service.ts` | CRUD service | prisma |
| 33 | `06-expense-cli/33-expense-tools.ts` | CRUD tools | langchain |
| 34 | `06-expense-cli/34-expense-cli.ts` | CLI agent | langchain |
| 35 | `06-expense-cli/35-expense-cli-delete-approval.ts` | delete approval | langgraph |
| 36 | `06-expense-cli/36-expense-cli-resume.ts` | CLI resume flow | langgraph |
| 37 | `06-expense-cli/37-expense-report.ts` | report + validation | prisma |
| 38 | `07-langgraph/38-langgraph-basic.ts` | graph / node / edge | @langchain/langgraph |
| 39 | `07-langgraph/39-langgraph-state.ts` | StateSchema + partial update | @langchain/langgraph |
| 40 | `07-langgraph/40-langgraph-reducers.ts` | ReducedValue / MessagesValue | @langchain/langgraph |
| 41 | `07-langgraph/41-langgraph-conditional.ts` | conditional edges | @langchain/langgraph |
| 42 | `07-langgraph/42-langgraph-loops.ts` | loop + recursionLimit | @langchain/langgraph |
| 43 | `07-langgraph/43-langgraph-send.ts` | Send / map-reduce | @langchain/langgraph |
| 44 | `07-langgraph/44-langgraph-command.ts` | Command update + goto | @langchain/langgraph |
| 45 | `07-langgraph/45-langgraph-persistence.ts` | graph persistence | @langchain/langgraph |
| 46 | `07-langgraph/46-langgraph-subgraph-shared.ts` | subgraph shared state | @langchain/langgraph |
| 47 | `07-langgraph/47-langgraph-subgraph-private.ts` | subgraph private state | @langchain/langgraph |
| 48 | `07-langgraph/48-langgraph-time-travel.ts` | replay + fork | @langchain/langgraph |
| 49 | `07-langgraph/49-langgraph-interrupt-basic.ts` | interrupt + resume | @langchain/langgraph |
| 50 | `07-langgraph/50-langgraph-interrupt-schema.ts` | responseSchema | @langchain/langgraph |
| 51 | `07-langgraph/51-langgraph-interrupt-tools.ts` | interrupt ใน tool | langchain |
| 52 | `07-langgraph/52-langgraph-stream-state.ts` | stream values / updates | @langchain/langgraph |
| 53 | `07-langgraph/53-langgraph-stream-messages.ts` | stream messages | @langchain/langgraph |
| 54 | `07-langgraph/54-langgraph-stream-custom.ts` | stream custom / debug | @langchain/langgraph |
| 55 | `08-advanced/55-langgraph-store-memory.ts` | InMemoryStore | @langchain/langgraph |
| 56 | `08-advanced/56-sqlite-vec-memory-store.ts` | long-term memory + semantic search | sqlite-vec |
| 57 | `08-advanced/57-langgraph-multi-agent.ts` | multi-agent delegation | langchain |
| 58 | `08-advanced/58-langgraph-fault-tolerance.ts` | retryPolicy | @langchain/langgraph |
| 59 | `09-embeddings-rag/59-embedding-basics.ts` | embeddings เบื้องต้น | axios |
| 60 | `09-embeddings-rag/60-similarity-metrics.ts` | cosine / dot / L2 | axios |
| 61 | `09-embeddings-rag/61-chunking.ts` | chunking + overlap | — |
| 62 | `09-embeddings-rag/62-sqlite-vec-setup.ts` | sqlite-vec setup | sqlite-vec |
| 63 | `09-embeddings-rag/63-sqlite-vec-store-search.ts` | store + KNN | sqlite-vec |
| 64 | `09-embeddings-rag/64-sqlite-vec-metadata.ts` | metadata filter | sqlite-vec |
| 65 | `09-embeddings-rag/65-rag-keyword.ts` | keyword RAG | langchain |
| 66 | `09-embeddings-rag/66-rag-semantic.ts` | semantic RAG (sqlite-vec) | langchain |
| 67 | `09-embeddings-rag/67-rag-hybrid.ts` | hybrid RAG + RRF | langchain |
| 68 | `10-context-engineering/68-dynamic-system-prompt.ts` | dynamic system prompt | langchain |
| 69 | `10-context-engineering/69-dynamic-tools.ts` | tool permissions | langchain |
| 70 | `10-context-engineering/70-context-editing.ts` | context editing | langchain |
| 71 | `10-context-engineering/71-model-routing.ts` | model routing | langchain |
| 72 | `11-evaluation-safety/72-eval-harness.ts` | eval harness | node:assert |
| 73 | `11-evaluation-safety/73-llm-as-judge.ts` | LLM-as-judge | langchain |
| 74 | `11-evaluation-safety/74-guardrails-pii.ts` | PII guardrails | langchain |
| 75 | `11-evaluation-safety/75-prompt-injection.ts` | prompt injection + HITL | langgraph |
| 76 | `12-rag-advanced/76-document-loaders.ts` | document loaders + chunking | fs |
| 77 | `12-rag-advanced/77-hybrid-search.ts` | hybrid search + RRF | sqlite-vec |
| 78 | `12-rag-advanced/78-reranking.ts` | LLM reranking | langchain |
| 79 | `12-rag-advanced/79-query-rewrite.ts` | multi-query rewrite | langchain |
| 80 | `12-rag-advanced/80-rag-eval.ts` | retrieval metrics | embeddings |
| 81 | `13-production-ops/81-observability.ts` | structured logs + metrics | — |
| 82 | `13-production-ops/82-checkpoint-pruning.ts` | checkpoint pruning | pg |
| 83 | `13-production-ops/83-http-api.ts` | HTTP API + SSE + auth/rate limit | express |
| 84 | `14-agent-advanced/84-agent-state-schema.ts` | custom agent state | langchain |
| 85 | `14-agent-advanced/85-content-blocks.ts` | content blocks | @langchain/core |
| 86 | `14-agent-advanced/86-mcp-tools.ts` | MCP tools | @modelcontextprotocol/sdk |
| 87 | `14-agent-advanced/87-rag-citations.ts` | citations + faithfulness | langchain |
| 88 | `14-agent-advanced/88-tool-error-fallback.ts` | tool error + fallback | langchain |
| 89 | `15-rag-ops/89-incremental-index.ts` | incremental index + cache | sqlite-vec |
| 90 | `16-deep-agents/90-deep-agent-basic.ts` | Deep Agents พื้นฐาน | deepagents |
| 91 | `16-deep-agents/91-deep-agent-filesystem.ts` | filesystem + planning | deepagents |

## Run

```bash
pnpm run 01        # รัน lesson ตามหมายเลข
pnpm run 14
pnpm typecheck     # ตรวจ type ทั้งโปรเจกต์
```

## วิธีทำแบบฝึกหัด

branch `main` เป็นโจทย์ ทุกไฟล์ใน `src/lessons/` (ยกเว้น `00-setup.ts`) มีโครงแบบนี้:

```ts
// ---------- ข้อ 1: <สิ่งที่ต้องทำ> ----------
// <รายละเอียดโจทย์ และผลที่ควรได้>
// แนวทาง: <ใบ้ว่าใช้ฟังก์ชัน/แนวคิดอะไร>
// 👉 เขียนโค้ดตรงนี้
```

1. เปิดไฟล์ lesson อ่าน header ด้านบนก่อน (อธิบายแนวคิดของบทนั้น)
2. เขียนโค้ดใต้บรรทัด `👉` ของแต่ละข้อ เรียงตามลำดับ (ข้อหลังมักใช้ตัวแปรจากข้อก่อน)
3. รัน `pnpm run NN` ดูผล และ `pnpm typecheck` ตรวจ type

ไฟล์ใน `src/configs/`, `src/services/`, `src/tools/` และ `src/mcp/` ให้มาครบแล้ว เรียกใช้ได้เลยโดยไม่ต้องเขียนเอง

## ดูเฉลย

เฉลยอยู่ที่ branch `solutions` (โค้ดเต็มของทุก lesson)

```bash
git fetch origin

# ดูเฉลยทั้งไฟล์ของ lesson หนึ่ง
git show origin/solutions:src/lessons/03-agents/17-agent-basic.ts

# เทียบโค้ดของเรากับเฉลยทั้งบท
git diff origin/solutions -- src/lessons/07-langgraph/
```

ถ้าจะสลับไปดูเฉลยทั้ง branch ขณะที่ยังมีงานค้าง ให้เก็บงานไว้ก่อน:

```bash
git stash
git switch solutions      # ครั้งแรกจะสร้าง branch ตาม origin/solutions ให้
# ... ดูเฉลย ...
git switch main
git stash pop
```

## Optional / ทางเลือก

| ต้องการ | คำสั่ง |
|---|---|
| embeddings local | `ollama pull nomic-embed-text` |
| embeddings ใน Node | `pnpm add @huggingface/transformers` |

> embeddings ผ่าน API ใช้ `EMBEDDING_MODEL` ใน `.env` ได้เลย (เช่น `mistral/mistral-embed`, 1024 มิติ)

## โครงสร้าง

```
src/
├── configs/     # axios instance, env, langchain model
├── lessons/
│   ├── 01-api-basics/
│   ├── 02-langchain-basics/
│   ├── 03-agents/
│   ├── 04-memory/
│   ├── 05-middleware/
│   ├── 06-expense-cli/
│   ├── 07-langgraph/
│   ├── 08-advanced/
│   ├── 09-embeddings-rag/
│   ├── 10-context-engineering/
│   ├── 11-evaluation-safety/
│   ├── 12-rag-advanced/
│   ├── 13-production-ops/
│   ├── 14-agent-advanced/
│   ├── 15-rag-ops/
│   └── 16-deep-agents/
├── mcp/         # MCP server ตัวอย่าง (lesson 86)
├── schemas/     # zod schema ของ env
├── services/    # implementation ของ tool (รันจริง)
└── tools/       # tool definition ที่โมเดลเห็น

prisma/          # schema + migrations (SQLite) — config อยู่ที่ prisma7.config.ts
generated/       # Prisma Client ที่ generate ออกมา
data/            # vectors.db / memory.db (sqlite-vec), embedding cache, เอกสารตัวอย่าง
```
