import { AIMessage, HumanMessage } from "@langchain/core/messages";
import { createAgent } from "langchain";
import { llm } from "../../configs/langchain.config.js";
import { calculateTool } from "../../tools/calculator.langchain.js";
import { weatherTool } from "../../tools/weather.langchain.js";

/**
 * Lesson 18: Agent หลาย tools
 *
 * เพิ่ม tool ตัวที่สอง แล้วปล่อยให้ agent ตัดสินใจเองว่าจะเรียกตัวไหน
 * - get_weather → ข้อมูลอากาศ
 * - calculate   → คำนวณเลข
 *
 * สังเกต: เราไม่ต้องเขียน if/else เลือก tool เอง
 * โมเดลอ่าน description + schema ของแต่ละ tool แล้วเลือก
 */

// ---------- ข้อ 1: agent ที่มี 2 tools ----------
// สร้าง agent ที่มีทั้ง weatherTool และ calculateTool
// systemPrompt บอกว่าใช้ get_weather เมื่อถามอากาศ และ calculate เมื่อต้องคำนวณ
// แนวทาง: ใส่ทั้งสอง tool ใน tools: [...] — ไม่ต้องเขียน if/else เลือก tool เอง
// 👉 เขียนโค้ดตรงนี้

// ---------- ข้อ 2: ถามคำถามที่ต้องใช้ทั้งสอง tool ----------
// ถาม "วันนี้อากาศที่กรุงเทพฯ เป็นยังไง แล้ว 123 * 45 เท่ากับเท่าไร"
// พิมพ์ชื่อ + args ของทุก tool call ที่ agent เรียก แล้วพิมพ์คำตอบสุดท้าย
// แนวทาง: AIMessage.isInstance(message) && message.tool_calls?.length
// 👉 เขียนโค้ดตรงนี้
