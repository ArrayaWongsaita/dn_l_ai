import axios from "axios";
import type { AxiosError } from "axios";
import { env } from "./env.config.js";

/**
 * axios instance กลางสำหรับเรียก LLM API
 *
 * ข้อดีเทียบกับการเรียก axios.post ตรง ๆ ทุกครั้ง:
 * - ตั้ง baseURL / timeout / header ครั้งเดียว
 * - เปลี่ยน API key หรือ URL ทีเดียว มีผลทุกที่
 * - จัดการ error รูปแบบเดียวกันทั้งโปรเจกต์
 */
export const llmClient = axios.create({
  baseURL: env.BASE_URL,
  timeout: 120_000, // โมเดล reasoning อาจใช้เวลานาน
});

// ---------- request interceptor ----------
// แนบ API key ทุก request ที่ยิงผ่าน instance นี้
// (อ่านจาก env ตอนยิงจริง จึงเปลี่ยน key ระหว่างรันได้)
llmClient.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${env.API_KEY}`;
  return config;
});

// ---------- response interceptor ----------
// แปลง error ให้อ่านง่าย แล้ว reject ต่อ (ไม่กลืน error)
llmClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ error?: { message?: string } }>) => {
    // ผู้ใช้กดยกเลิก (AbortController) ไม่ใช่ error จริง
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    const status = error.response?.status;
    const apiMessage = error.response?.data?.error?.message;

    if (status) {
      console.error(`[llmClient] ${status}: ${apiMessage ?? error.message}`);
    } else if (error.code === "ECONNABORTED") {
      console.error(`[llmClient] timeout หลัง ${error.config?.timeout} ms`);
    } else {
      console.error(`[llmClient] ${error.message}`);
    }

    return Promise.reject(error);
  },
);
