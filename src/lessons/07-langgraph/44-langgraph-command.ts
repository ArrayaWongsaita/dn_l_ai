import {
  Command,
  END,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 44: Command — update + goto ในจังหวะเดียว
 *
 * ปกติ node คืน state update แล้ว edge ตัดสินใจเส้นทาง
 * Command รวมสองอย่างไว้ใน node เดียว
 *
 * ต้องประกาศ ends ใน addNode เพื่อบอกว่า Command อาจไปที่ไหนได้
 */

const State = new StateSchema({
  value: z.number().default(0),
});

const graph = new StateGraph(State)
  .addNode(
    "start",
    () =>
      new Command({
        update: { value: 1 },
        goto: "finish",
      }),
    { ends: ["finish"] },
  )
  .addNode("finish", (state) => ({ value: state.value + 10 }))
  .addEdge(START, "start")
  .addEdge("finish", END)
  .compile();

const result = await graph.invoke({ value: 0 });
console.log("result:", result);
