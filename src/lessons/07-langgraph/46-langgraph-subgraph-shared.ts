import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 46: Subgraph (shared state)
 *
 * Subgraph = graph ที่เอาไปใช้เป็น node ของ graph ใหญ่
 * ถ้า state schema ใช้ key ร่วมกัน สามารถ addNode(subgraph) ตรง ๆ ได้
 */

const State = new StateSchema({
  foo: z.string(),
});

const subgraph = new StateGraph(State)
  .addNode("sub", (state) => ({ foo: `${state.foo} → sub` }))
  .addEdge(START, "sub")
  .addEdge("sub", END)
  .compile();

const parent = new StateGraph(State)
  .addNode("start", (state) => ({ foo: `${state.foo} → start` }))
  .addNode("child", subgraph)
  .addEdge(START, "start")
  .addEdge("start", "child")
  .addEdge("child", END)
  .compile();

console.log(await parent.invoke({ foo: "hello" }));
