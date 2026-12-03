import {
  addExpenseTool,
  deleteExpenseTool,
  listExpensesTool,
  summarizeExpensesTool,
  updateExpenseTool,
} from "../../tools/expense.tool.js";

/**
 * Lesson 33: Expense CRUD tools
 *
 * ห่อ service เป็น LangChain tools
 * ทดสอบด้วย tool.invoke() ตรง ๆ ก่อนส่งให้ agent
 */

const added = await addExpenseTool.invoke({
  title: "ค่าแท็กซี่",
  amountBaht: 85,
  category: "travel",
});
console.log("added:", added);

const listed = await listExpensesTool.invoke({ limit: 5 });
console.log("listed:", listed);

const updated = await updateExpenseTool.invoke({
  id: added.id,
  amountBaht: 95,
});
console.log("updated:", updated);

const summary = await summarizeExpensesTool.invoke({});
console.log("summary:", summary);

const deleted = await deleteExpenseTool.invoke({
  id: added.id,
});
console.log("deleted:", deleted);
