import { HumanMessage } from "@langchain/core/messages";
import { llm } from "../../configs/langchain.config.js";
import { embed } from "../../services/embedding.service.js";
import { buildRagPrompt, policyTexts } from "../../services/rag-demo.service.js";
import {
  openVectorDb,
  replaceChunks,
  searchChunks,
} from "../../services/vector-store.service.js";

/**
 * Lesson 66: Semantic RAG ด้วย sqlite-vec
 *
 * ต่างจาก lesson 65:
 * - 65 ค้นด้วย keyword (bigram)
 * - 66 ค้นด้วย embeddings + sqlite-vec
 *
 * flow: embed chunks → เก็บ vec0 → embed query → KNN top-k → ตอบจาก context
 */

const question = "ลาพักร้อนได้กี่วัน";

// ---------- ข้อ 1: index เอกสารลง sqlite-vec ----------
// embed policyTexts แล้วเก็บลง vector DB (source "employee-handbook.md", category "hr")
// แนวทาง: openVectorDb() + replaceChunks(db, [{ id, text, source, category, vector }])
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: retrieve ด้วย KNN ----------
// embed คำถามแล้วหา 2 chunk ที่ใกล้ที่สุด พิมพ์ distance + text
// แนวทาง: searchChunks(db, queryVector, k)
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: ตอบจาก context ----------
// รวม chunk เป็น context แบบมีเลขกำกับ แล้วให้โมเดลตอบ จากนั้นปิด DB
// แนวทาง: buildRagPrompt(context, question)
// 👉 เขียนโค้ดตรงนี้
