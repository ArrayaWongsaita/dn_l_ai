import type { WeatherArgs } from "../tools/weather.tool.js";

/**
 * Implementation ของ tool get_weather
 *
 * ใช้ mock data เพื่อให้ lesson โฟกัสที่ flow ของ tool calling
 * ของจริงสามารถเปลี่ยนไปเรียก API สภาพอากาศได้เลย โดยไม่ต้องแก้ lesson
 */

const mockWeather: Record<string, { tempC: number; condition: string }> = {
  กรุงเทพฯ: { tempC: 33, condition: "มีเมฆบางส่วน" },
  เชียงใหม่: { tempC: 27, condition: "ฝนตกเล็กน้อย" },
};

export async function getWeather(args: WeatherArgs) {
  const found = mockWeather[args.location];

  if (!found) {
    return {
      location: args.location,
      error: "ไม่พบข้อมูลอากาศของเมืองนี้",
    };
  }

  const temperature =
    args.unit === "fahrenheit" ? (found.tempC * 9) / 5 + 32 : found.tempC;

  return {
    location: args.location,
    temperature,
    unit: args.unit ?? "celsius",
    condition: found.condition,
  };
}
