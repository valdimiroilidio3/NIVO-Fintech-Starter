import type { Asset, DemoCard, Transaction } from "./types";

export const initialBalance = 7610.00;

export const initialCard: DemoCard = {
  id: "card_demo_01",
  holder: "CHELTON MAHOZE",
  lastFour: "2048",
  expiry: "08/29",
  frozen: false
};

export const transactions: Transaction[] = [
  { id: "txn_1001", merchant: "Continente", category: "Groceries", date: "Today, 10:42", amount: -48.25, currency: "EUR", kind: "expense", status: "completed", initials: "C" },
  { id: "txn_1002", merchant: "Studio Salary", category: "Income", date: "Today, 08:15", amount: 1250.00, currency: "EUR", kind: "income", status: "completed", initials: "S" },
  { id: "txn_1003", merchant: "Spotify", category: "Subscriptions", date: "Yesterday", amount: -10.99, currency: "EUR", kind: "expense", status: "completed", initials: "S" },
  { id: "txn_1004", merchant: "Uber", category: "Transport", date: "Yesterday", amount: -12.60, currency: "EUR", kind: "expense", status: "pending", initials: "U" },
  { id: "txn_1005", merchant: "Transfer received", category: "Transfer", date: "Oct 09", amount: 220.00, currency: "EUR", kind: "income", status: "completed", initials: "↙" }
];

export const assets: Asset[] = [
  { symbol: "BTC", name: "Bitcoin", quantity: 0.042, valueEur: 2480, changePercent: 2.4 },
  { symbol: "ETH", name: "Ethereum", quantity: 0.82, valueEur: 1680, changePercent: 1.2 },
  { symbol: "SOL", name: "Solana", quantity: 5.6, valueEur: 840, changePercent: -0.8 }
];

export const chartData = [
  { day: "Mon", value: 5800 }, { day: "Tue", value: 6100 },
  { day: "Wed", value: 5940 }, { day: "Thu", value: 6520 },
  { day: "Fri", value: 6310 }, { day: "Sat", value: 7040 },
  { day: "Sun", value: 7610 }
];
