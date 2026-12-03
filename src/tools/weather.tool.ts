import z from "zod";

/**
 * Tool: get_weather
 *
 * แยกไว้ที่ src/tools/ เพื่อให้ lesson โฟกัสที่ขั้นตอนการเรียก API
 * ส่วน "หน้าตา tool" ที่โมเดลเห็น (ชื่อ + description + schema) รวมไว้ที่นี่ที่เดียว
 */

export const weatherArgsSchema = z.object({
  location: z.string().describe("ชื่อเมืองหรือจังหวัด เช่น กรุงเทพฯ เชียงใหม่"),
  unit: z.enum(["celsius", "fahrenheit"]).optional().describe("หน่วยอุณหภูมิ"),
});

export type WeatherArgs = z.infer<typeof weatherArgsSchema>;

export const weatherTool = {
  type: "function",
  function: {
    name: "get_weather",
    description: "ดึงข้อมูลสภาพอากาศปัจจุบันของเมืองที่ระบุ",
    parameters: { ...z.toJSONSchema(weatherArgsSchema), $schema: undefined },
  },
};
