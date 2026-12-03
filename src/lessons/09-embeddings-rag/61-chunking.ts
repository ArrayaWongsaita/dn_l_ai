import { chunkText } from "../../services/chunking.service.js";

/**
 * Lesson 61: Chunking
 *
 * เอกสารยาวต้องถูกแบ่งเป็น chunk ก่อน embed
 * - chunk ใหญ่เกิน → embeddings จับใจความไม่ดี
 * - chunk เล็กเกิน → ขาด context
 * - overlap ช่วยไม่ให้ข้อมูลขาดตรงรอยต่อ
 *
 * เก็บ metadata (source, index) ไว้ด้วยเพื่ออ้างอิงตอนตอบ
 * ตัว chunker อยู่ที่ src/services/chunking.service.ts
 */

const document = `
นโยบายการลางานของบริษัท
พนักงานใหม่มีสิทธิลาพักร้อน 10 วันต่อปี เมื่อทำงานครบ 1 ปีเพิ่มเป็น 15 วัน
การลาป่วยต้องแจ้งหัวหน้าก่อนเริ่มงาน และแนบใบรับรองแพทย์หากลาเกิน 3 วัน
บริษัทมีประกันสุขภาพให้พนักงานทุกคน เริ่มมีผลหลังผ่านทดลองงาน 120 วัน
การเบิกค่าเดินทางต้องมีใบเสร็จและส่งภายใน 30 วันนับจากวันที่ใช้จ่าย
พนักงานสามารถทำงานจากบ้านได้ 2 วันต่อสัปดาห์ โดยแจ้งหัวหน้าล่วงหน้า
`.trim();

const chunks = chunkText(document, "employee-handbook.md");

console.log("จำนวน chunks:", chunks.length);

for (const chunk of chunks) {
  console.log(`\n[${chunk.id}] source=${chunk.source}`);
  console.log(chunk.text);
}

// chunk เหล่านี้คือสิ่งที่จะถูก embed และเก็บใน vector store
