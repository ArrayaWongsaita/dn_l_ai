import axios from "axios";
import { env } from "../../configs/env.config.js";

// lesson นี้เขียน axios ตรง ๆ เพื่อให้เห็นว่า request ประกอบด้วยอะไรบ้าง
// (lesson 02 เป็นต้นไปใช้ instance กลางจาก src/configs/axios.config.ts)

const question = "ทำไมท้องฟ้าถึงสีฟ้า ตอบเป็นภาษาไทย";

const response = await axios.post(
  `${env.BASE_URL}/chat/completions`,
  {
    model: env.LLM_MODEL,
    messages: [{ role: "user", content: question }],
  },
  {
    headers: {
      Authorization: `Bearer ${env.API_KEY}`,
    },
  },
);

console.log("response", response.data.choices[0].message.content);
