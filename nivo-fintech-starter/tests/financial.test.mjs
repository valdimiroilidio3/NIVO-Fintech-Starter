import { test } from "node:test";
import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";
import ts from "typescript";
const source = await readFile(new URL("../src/lib/financial.ts", import.meta.url), "utf8");
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
const { calculateOverview, parseEuroAmount, toCents, transactionDateKey } = await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);

const tx = (partial) => ({ merchant: "Test", category: "Food", currency: "EUR", kind: "expense", status: "completed", initials: "T", ...partial });
const now = new Date(2026, 11, 14, 12);

test("calculations count completed income and expenses exactly once within inclusive calendar dates", () => {
  const data = [
    tx({ id: "a", date: "2026-12-14", amount: -0.1 }),
    tx({ id: "b", date: "2026-12-08", amount: -0.2 }),
    tx({ id: "b", date: "2026-12-08", amount: -0.2 }),
    tx({ id: "income", date: "2026-12-10", amount: 10.05, kind: "income", category: "Pay" }),
    tx({ id: "outside", date: "2026-12-07", amount: -5 }),
    tx({ id: "pending", date: "2026-12-14", amount: -15, status: "pending" }),
    tx({ id: "failed", date: "2026-12-14", amount: -20, status: "failed" }),
    tx({ id: "transfer", date: "2026-12-14", amount: -50, kind: "transfer" }),
    tx({ id: "legacy-transfer", date: "2026-12-14", amount: 220, kind: "income", category: "Transfer" }),
    tx({ id: "bad-sign", date: "2026-12-14", amount: 30, kind: "expense" }),
    tx({ id: "undated", date: "Yesterday", amount: -99 }),
  ];
  const result = calculateOverview(data, 7, now);
  assert.equal(result.expenses, 30); assert.equal(result.income, 1005); assert.equal(result.net, 975);
  assert.equal(result.previousExpenses, 500); assert.equal(result.undated, 1);
  assert.equal(result.spending[0].percentage, 100); assert.equal(result.sorted.length, 10);
  assert.equal(result.activity.reduce((sum, day) => sum + day.expenses, 0), 30);
  assert.equal(calculateOverview(data, 30, now).expenses, 530);
});

test("money input accepts cents only and avoids floating point subtraction", () => {
  assert.equal(parseEuroAmount("12.30"), 1230); assert.equal(parseEuroAmount("0,05"), 5);
  for (const invalid of ["", "0", "-1", "0.001", "1e2", "1.", "Infinity"]) assert.equal(parseEuroAmount(invalid), null);
  assert.equal(toCents(0.1) + toCents(0.2), 30);
});

test("unreliable and invalid dates are not guessed", () => {
  assert.equal(transactionDateKey("Today, 10:42"), null); assert.equal(transactionDateKey("2026-02-31"), null);
  assert.equal(transactionDateKey("2026-12-14"), "2026-12-14");
});

test("empty periods produce zero totals and no invented data", () => {
  const r = calculateOverview([], 90, now);
  assert.equal(r.hasActivity, false); assert.equal(r.expenses, 0); assert.equal(r.income, 0); assert.equal(r.spending.length, 0);
});
