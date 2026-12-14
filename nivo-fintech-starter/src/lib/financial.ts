import type { Transaction } from "./types";

export type Period = 7 | 30 | 90;
export type CategoryTotal = { category: string; cents: number; percentage: number };
export type ActivityPoint = { date: string; endDate: string; income: number; expenses: number };

// Amounts in the existing store are EUR numbers. Convert at the boundary and do
// every aggregation in integer cents; transfers are not income or expenses.
export function toCents(amount: number): number {
  return Number.isFinite(amount) ? Math.round(amount * 100) : 0;
}

export function parseEuroAmount(value: string): number | null {
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const euros = Number(match[1]);
  const cents = euros * 100 + Number((match[2] || "").padEnd(2, "0"));
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
}

export function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// Only ISO timestamps/dates are reliable. Historic labels like "Yesterday"
// cannot be interpreted after reload and are deliberately not guessed.
export function transactionDateKey(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value)) return null;
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value);
  return Number.isNaN(date.getTime()) ? null : localDateKey(date);
}

function shiftedDay(base: Date, offset: number): string {
  const date = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset, 12);
  return localDateKey(date);
}

export function deduplicate(items: Transaction[]): Transaction[] {
  const seen = new Set<string>();
  return items.filter(item => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export function calculateOverview(items: Transaction[], period: Period, now: Date = new Date()) {
  const today = shiftedDay(now, 0);
  const start = shiftedDay(now, -(period - 1));
  const previousStart = shiftedDay(now, -(period * 2 - 1));
  const unique = deduplicate(items);
  const inRange = (item: Transaction, from: string, to: string) => {
    const key = transactionDateKey(item.date);
    return key !== null && key >= from && key <= to;
  };
  const current = unique.filter(item => inRange(item, start, today));
  // Only completed, correctly signed EUR income and expenses affect cash flow.
  // Older demo data marked an incoming transfer as income; its Transfer category
  // takes precedence so it is not misrepresented as income.
  const financial = (list: Transaction[]) => list.filter(item => item.currency === "EUR" && item.status === "completed" && item.category.trim().toLowerCase() !== "transfer" && ((item.kind === "income" && item.amount > 0) || (item.kind === "expense" && item.amount < 0)));
  const completed = financial(current);
  const previous = financial(unique.filter(item => inRange(item, previousStart, shiftedDay(now, -period))));
  const income = completed.filter(item => item.kind === "income").reduce((sum, item) => sum + toCents(item.amount), 0);
  const expenses = completed.filter(item => item.kind === "expense").reduce((sum, item) => sum - toCents(item.amount), 0);
  const previousExpenses = previous.filter(item => item.kind === "expense").reduce((sum, item) => sum - toCents(item.amount), 0);
  const categories = new Map<string, number>();
  completed.filter(item => item.kind === "expense").forEach(item => categories.set(item.category || "Other", (categories.get(item.category || "Other") || 0) - toCents(item.amount)));
  const spending: CategoryTotal[] = Array.from(categories, ([category, cents]) => ({ category, cents, percentage: expenses ? cents / expenses * 100 : 0 })).sort((a, b) => b.cents - a.cents);
  const bucketSize = period === 7 ? 1 : period === 30 ? 5 : 15;
  const activity: ActivityPoint[] = [];
  for (let offset = -(period - 1); offset <= 0; offset += bucketSize) {
    const from = shiftedDay(now, offset);
    const to = shiftedDay(now, Math.min(offset + bucketSize - 1, 0));
    const bucket = completed.filter(item => inRange(item, from, to));
    activity.push({ date: from, endDate: to, income: bucket.filter(item => item.kind === "income").reduce((s, item) => s + toCents(item.amount), 0), expenses: bucket.filter(item => item.kind === "expense").reduce((s, item) => s - toCents(item.amount), 0) });
  }
  const sorted = [...unique].sort((a, b) => (transactionDateKey(b.date) || "").localeCompare(transactionDateKey(a.date) || ""));
  return { current, sorted, income, expenses, net: income - expenses, previousExpenses, spending, activity, hasActivity: completed.length > 0, undated: unique.filter(item => !transactionDateKey(item.date)).length };
}
