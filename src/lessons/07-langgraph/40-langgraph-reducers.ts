import {
  END,
  MessagesValue,
  ReducedValue,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 40: Reducers
 *
 * ปกติ state key ใช้ last-write-wins
 * ถ้าต้องการ "สะสม" ค่า ต้องประกาศ reducer
 *
 * - MessagesValue  → reducer สำหรับ message list (append/update by id)
 * - ReducedValue   → reducer ที่เรากำหนดเอง
 */

const State = new StateSchema({
  messages: MessagesValue,
  tags: new ReducedValue(z.array(z.string()).default(() => []), {
    inputSchema: z.string(),
    reducer: (left, right) => left.concat(right),
  }),
});

const graph = new StateGraph(State)
  .addNode("first", () => ({
    tags: "first",
    messages: [{ role: "ai" as const, content: "จาก first" }],
  }))
  .addNode("second", () => ({
    tags: "second",
    messages: [{ role: "ai" as const, content: "จาก second" }],
  }))
  .addEdge(START, "first")
  .addEdge("first", "second")
  .addEdge("second", END)
  .compile();

const result = await graph.invoke({
  messages: [{ role: "user", content: "hello" }],
});

console.log("tags:", result.tags);
console.log("messages:", result.messages.length);

// ถ้าใช้ z.string() ธรรมดา tags จะเหลือแค่ "second"
// reducer ทำให้ได้ ["first", "second"]
