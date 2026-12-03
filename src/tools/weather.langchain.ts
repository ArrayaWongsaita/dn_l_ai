import { tool } from "@langchain/core/tools";
import { getWeather } from "../services/weather.service.js";
import { weatherArgsSchema } from "./weather.tool.js";

/**
 * LangChain adapter ของ tool get_weather
 *
 * ห่อ implementation เดิม (getWeather) + zod schema เดิม
 * ให้กลายเป็น tool ที่ createAgent ใช้ได้
 */
export const weatherTool = tool(getWeather, {
  name: "get_weather",
  description: "ดึงข้อมูลสภาพอากาศปัจจุบันของเมืองที่ระบุ",
  schema: weatherArgsSchema,
});
