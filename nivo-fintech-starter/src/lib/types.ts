export type TransactionStatus = "completed" | "pending" | "failed";
export type TransactionKind = "income" | "expense" | "transfer";

export type Transaction = {
  id: string;
  merchant: string;
  category: string;
  date: string;
  amount: number;
  currency: "EUR";
  kind: TransactionKind;
  status: TransactionStatus;
  initials: string;
};

export type DemoCard = {
  id: string;
  holder: string;
  lastFour: string;
  expiry: string;
  frozen: boolean;
};

export type Asset = {
  symbol: string;
  name: string;
  quantity: number;
  valueEur: number;
  changePercent: number;
};
