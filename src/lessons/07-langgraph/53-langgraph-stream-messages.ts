import { HumanMessage } from "@langchain/core/messages";
import {
  END,
  MessagesValue,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import { llm } from "../../configs/langchain.config.js";

/**
 * Lesson 53: Streaming — messages (token by token)
 *
 * streamMode: "messages" ให้ tuple [messageChunk, metadata]
 * แม้ node จะเรียก model.invoke() (ไม่ใช่ stream) ก็ยังได้ token ทีละตัว
 */

const State = new StateSchema({
  messages: MessagesValue,
});

const graph = new StateGraph(State)
  .addNode("chat", async (state) => {
    const response = await llm.invoke(state.messages);
    return { messages: [response] };
  })
  .addEdge(START, "chat")
  .addEdge("chat", END)
  .compile();

// ---------- ข้อ 1: stream token จาก node ----------
// stream graph ด้วย HumanMessage "เล่าเรื่องตลกสั้น ๆ 1 เรื่อง" แล้วพิมพ์ token ทีละตัวจาก node "chat"
// แนวทาง: streamMode: "messages" ได้ [chunk, metadata] — ดู metadata.langgraph_node
//          (แม้ node จะเรียก llm.invoke() ไม่ใช่ stream ก็ยังได้ token ทีละตัว)
// 👉 เขียนโค้ดตรงนี้
