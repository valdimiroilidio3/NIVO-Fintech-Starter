"use client";

import { create } from "zustand";
import { z } from "zod";
import { persist, createJSONStorage } from "zustand/middleware";
import { initialBalance, initialCard, createDemoTransactions } from "./demo-data";
import { parseEuroAmount, toCents } from "./financial";
import type { DemoCard, Transaction } from "./types";

// If saved data cannot be read safely, never overwrite it with demo defaults.
// The session can still run in memory and the UI warns that changes are not saved.
let storageProblem = false;
let storageReadOnly = false;
const reportStorageError = () => {
  storageProblem = true;
  storageReadOnly = true;
  if (typeof window !== "undefined") window.dispatchEvent(new Event("nivo-storage-error"));
};
export const hasDemoStorageProblem = () => storageProblem;

const transactionSchema = z.object({
  id: z.string(), merchant: z.string(), category: z.string(), date: z.string(),
  amount: z.number().finite(), currency: z.literal("EUR"),
  kind: z.enum(["income", "expense", "transfer"]), status: z.enum(["completed", "pending", "failed"]), initials: z.string()
}).passthrough();
const cardSchema = z.object({ id: z.string(), holder: z.string(), lastFour: z.string(), expiry: z.string(), frozen: z.boolean() }).passthrough();

const safeStorage = {
  getItem: (name: string) => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(name);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object" || !parsed.state || typeof parsed.state !== "object" || Array.isArray(parsed.state) || (parsed.version !== undefined && parsed.version !== 0)) throw new Error("Invalid demo storage");
      }
      return raw;
    } catch { reportStorageError(); return null; }
  },
  setItem: (name: string, value: string) => {
    if (storageReadOnly) { reportStorageError(); return; }
    try { window.localStorage.setItem(name, value); } catch { reportStorageError(); }
  },
  removeItem: (name: string) => {
    if (storageReadOnly) { reportStorageError(); return; }
    try { window.localStorage.removeItem(name); } catch { reportStorageError(); }
  }
};

type DemoState = {
  balance: number;
  card: DemoCard;
  items: Transaction[];
  balanceVisible: boolean;
  toggleBalance: () => void;
  toggleCardFrozen: () => void;
  simulateTransfer: (recipient: string, amount: string) => { ok: boolean; message: string };
};

export const useDemoStore = create<DemoState>()(persist((set, get) => ({
  balance: initialBalance,
  card: initialCard,
  items: createDemoTransactions(),
  balanceVisible: true,
  toggleBalance: () => set(state => ({ balanceVisible: !state.balanceVisible })),
  toggleCardFrozen: () => set(state => ({ card: { ...state.card, frozen: !state.card.frozen } })),
  simulateTransfer: (recipient, amount) => {
    const { balance, items } = get();
    if (!recipient.trim()) return { ok: false, message: "Enter a recipient." };
    const cents = parseEuroAmount(amount);
    if (cents === null) return { ok: false, message: "Enter a valid amount with up to two decimal places." };
    if (cents > toCents(balance)) return { ok: false, message: "Insufficient demo balance." };
    const entry: Transaction = {
      id: `demo_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      merchant: `Transfer to ${recipient.trim()}`, category: "Transfer", date: new Date().toISOString(),
      amount: -cents / 100, currency: "EUR", kind: "transfer", status: "completed", initials: recipient.trim().slice(0, 1).toUpperCase()
    };
    set({ balance: (toCents(balance) - cents) / 100, items: [entry, ...items] });
    return { ok: true, message: "Demo transfer recorded. No real money was moved." };
  }
}), {
  name: "nivo-demo-state-v1",
  storage: createJSONStorage(() => safeStorage),
  merge: (persisted, current) => {
    if (persisted === undefined) return current;
    if (!persisted || typeof persisted !== "object" || Array.isArray(persisted)) {
      reportStorageError();
      return current;
    }
    const saved = persisted as Record<string, unknown>;
    const result = { ...current };
    if (saved.balance !== undefined) {
      const balance = z.number().finite().nonnegative().safeParse(saved.balance);
      if (balance.success) result.balance = balance.data;
      else { result.balance = 0; reportStorageError(); }
    }
    if (saved.balanceVisible !== undefined) {
      if (typeof saved.balanceVisible === "boolean") result.balanceVisible = saved.balanceVisible;
      else { result.balanceVisible = false; reportStorageError(); }
    }
    if (saved.card !== undefined) {
      const card = cardSchema.safeParse(saved.card);
      if (card.success) result.card = card.data;
      else reportStorageError();
    }
    if (saved.items !== undefined) {
      if (!Array.isArray(saved.items)) { result.items = []; reportStorageError(); }
      else {
        result.items = [];
        for (const item of saved.items) {
          const parsed = transactionSchema.safeParse(item);
          if (parsed.success) result.items.push(parsed.data);
          else reportStorageError();
        }
      }
    }
    return result;
  },
  partialize: state => ({ balance: state.balance, card: state.card, items: state.items, balanceVisible: state.balanceVisible })
}));
