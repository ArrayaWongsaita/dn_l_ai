import { HumanMessage } from "@langchain/core/messages";
import { createAgent, tool } from "langchain";
import type { ReactAgent } from "langchain";
import * as z from "zod";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";
import { weatherTool } from "../../tools/weather.langchain.js";

/**
 * Lesson 57: Multi-agent (delegation)
 *
 * วิธีที่ตรงไปตรงมา: สร้าง expert agents แล้วห่อเป็น tools ให้ supervisor
 * - weather expert → get_weather
 * - math expert    → calculate
 * - supervisor     → เลือก expert ที่เหมาะสม
 *
 * นี่คือ pattern "agents as tools" ซึ่งใช้ได้จริงและ debug ง่าย
 */

// ---------- ข้อ 1: expert agents ----------
// สร้าง weather expert (weatherTool) และ math expert (calculateTool) ตอบสั้น ๆ
// แนวทาง: createAgent คนละตัว systemPrompt บอกบทบาทของแต่ละคน
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ห่อ agent เป็น tool ----------
// เขียน agentAsTool(agent: ReactAgent, name, description) คืน tool ที่รับ { question }
// ให้ expert ทำงานจนจบแล้วคืนข้อความสุดท้าย — แล้วสร้าง ask_weather_expert และ ask_math_expert
// แนวทาง: ภายใน tool เรียก agent.invoke({ messages: [new HumanMessage(question)] })
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 3: supervisor ----------
// สร้าง supervisor ที่มีสอง tool จากข้อ 2 แล้วถาม
// "ช่วยถามผู้เชี่ยวชาญว่าอากาศกรุงเทพฯ เป็นไง และ 123 * 45 เท่ากับเท่าไร" พิมพ์คำตอบสุดท้าย
// แนวทาง: systemPrompt บอกว่าเรื่องไหนส่งให้ expert คนไหน และให้สรุปเป็นภาษาไทย
// 👉 เขียนโค้ดตรงนี้
