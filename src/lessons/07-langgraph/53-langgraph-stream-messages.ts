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

const stream = await graph.stream(
  {
    messages: [new HumanMessage("เล่าเรื่องตลกสั้น ๆ 1 เรื่อง")],
  },
  { streamMode: "messages" },
);

for await (const [chunk, metadata] of stream) {
  if (!chunk.text) continue;
  // metadata.langgraph_node บอกว่า token มาจาก node ไหน (ที่นี่มีแค่ "chat")
  if (metadata.langgraph_node === "chat") process.stdout.write(chunk.text);
}

console.log();
