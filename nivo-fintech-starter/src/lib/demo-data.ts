import type { Asset, DemoCard, Transaction } from "./types";

export const initialBalance = 7610.00;
export const initialCard: DemoCard = { id: "card_demo_01", holder: "CHELTON MAHOZE", lastFour: "2048", expiry: "08/29", frozen: false };

// Relative dates are generated once when a new demo is created and persisted.
// All values below are fixtures, not real financial activity.
export function createDemoTransactions(now = new Date()): Transaction[] {
  const daysAgo = (days: number, hour: number) => {
    const date = new Date(now);
    date.setDate(date.getDate() - days);
    date.setHours(hour, 15, 0, 0);
    return date.toISOString();
  };
  return [
    { id: "txn_1001", merchant: "Continente", category: "Groceries", date: daysAgo(0, 10), amount: -48.25, currency: "EUR", kind: "expense", status: "completed", initials: "C" },
    { id: "txn_1002", merchant: "Studio Salary", category: "Income", date: daysAgo(0, 8), amount: 1250, currency: "EUR", kind: "income", status: "completed", initials: "S" },
    { id: "txn_1003", merchant: "Spotify", category: "Subscriptions", date: daysAgo(1, 12), amount: -10.99, currency: "EUR", kind: "expense", status: "completed", initials: "S" },
    { id: "txn_1004", merchant: "Uber", category: "Transport", date: daysAgo(1, 9), amount: -12.60, currency: "EUR", kind: "expense", status: "pending", initials: "U" },
    { id: "txn_1005", merchant: "Transfer received", category: "Transfer", date: daysAgo(3, 11), amount: 220, currency: "EUR", kind: "transfer", status: "completed", initials: "↙" }
  ];
}
export const assets: Asset[] = [
  { symbol: "BTC", name: "Bitcoin", quantity: 0.042, valueEur: 2480, changePercent: 2.4 },
  { symbol: "ETH", name: "Ethereum", quantity: 0.82, valueEur: 1680, changePercent: 1.2 },
  { symbol: "SOL", name: "Solana", quantity: 5.6, valueEur: 840, changePercent: -0.8 }
];
