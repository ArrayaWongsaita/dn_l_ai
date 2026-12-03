import {
  END,
  MemorySaver,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import * as z from "zod";

/**
 * Lesson 47: Subgraph (private state + persistence modes)
 *
 * ตอนที่ 1: parent กับ subgraph มี state คนละชุด
 * → เรียก subgraph.invoke() ใน node แล้ว map input/output เอง
 *
 * ตอนที่ 2: subgraph persistence
 * - checkpointer: false → stateless (เริ่มใหม่ทุกครั้ง)
 * - checkpointer: true  → per-thread (จำ state ข้าม invocation)
 * - ไม่ระบุ (default)   → per-invocation (จำเฉพาะภายใน invocation นั้น)
 */

// ---------- ตอนที่ 1: private state ----------
const SubState = new StateSchema({
  bar: z.string(),
});

const subgraph = new StateGraph(SubState)
  .addNode("upper", (state) => ({ bar: state.bar.toUpperCase() }))
  .addEdge(START, "upper")
  .addEdge("upper", END)
  .compile();

const ParentState = new StateSchema({
  foo: z.string(),
  result: z.string().default(""),
});

const parent = new StateGraph(ParentState)
  .addNode("callSub", async (state) => {
    // map parent → subgraph
    const output = await subgraph.invoke({ bar: state.foo });

    // map subgraph → parent
    return { result: output.bar };
  })
  .addEdge(START, "callSub")
  .addEdge("callSub", END)
  .compile();

console.log("private state:", await parent.invoke({ foo: "hello private state" }));

// ---------- ตอนที่ 2: persistence modes ----------
// subgraph มี count เป็น private state (parent ไม่มี key นี้)
// parent เก็บแค่ result ที่ subgraph ส่งกลับมา
const CounterSubState = new StateSchema({
  count: z.number().default(0),
  result: z.number().default(0),
});

const counterBuilder = new StateGraph(CounterSubState)
  .addNode("increment", (state) => ({
    count: state.count + 1,
    result: state.count + 1,
  }))
  .addEdge(START, "increment")
  .addEdge("increment", END);

const statelessSub = counterBuilder.compile({ checkpointer: false });
const perThreadSub = counterBuilder.compile({ checkpointer: true });

const CounterParentState = new StateSchema({
  result: z.number().default(0),
});

const makeCounterParent = (child: typeof statelessSub) =>
  new StateGraph(CounterParentState)
    .addNode("child", child)
    .addEdge(START, "child")
    .addEdge("child", END)
    .compile({ checkpointer: new MemorySaver() });

const statelessParent = makeCounterParent(statelessSub);
const statelessConfig = { configurable: { thread_id: "subgraph-stateless" } };
await statelessParent.invoke({ result: 0 }, statelessConfig);
const statelessSecond = await statelessParent.invoke({}, statelessConfig);

const threadParent = makeCounterParent(perThreadSub);
const threadConfig = { configurable: { thread_id: "subgraph-per-thread" } };
await threadParent.invoke({ result: 0 }, threadConfig);
const threadSecond = await threadParent.invoke({}, threadConfig);

console.log("\nstateless second:", statelessSecond);
console.log("per-thread second:", threadSecond);

// stateless     → count กลับไปเริ่มที่ 1 ทุกครั้ง
// per-thread    → count สะสมเป็น 2
