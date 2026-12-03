import {
  addExpense,
  deleteExpense,
  listExpenses,
  summarizeExpenses,
  updateExpense,
} from "../../services/expense.service.js";

/**
 * Lesson 32: Expense service — CRUD ครบชุด
 *
 * ทดสอบ service ตรง ๆ ก่อนเอาไปห่อเป็น tool
 * - addExpense
 * - listExpenses
 * - updateExpense
 * - deleteExpense
 * - summarizeExpenses
 */

const created = await addExpense({
  title: "ข้าวผัด",
  amountBaht: 120,
  category: "food",
});

console.log("created:", created);

const updated = await updateExpense(created.id, {
  amountBaht: 150,
  category: "food",
});

console.log("updated:", updated);

const all = await listExpenses({ limit: 5 });
console.log("list:", all);

const summary = await summarizeExpenses();
console.log("summary:", summary);

await deleteExpense(created.id);
console.log("deleted id:", created.id);
