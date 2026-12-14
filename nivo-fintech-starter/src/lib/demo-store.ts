"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { initialBalance, initialCard, createDemoTransactions } from "./demo-data";
import { parseEuroAmount, toCents } from "./financial";
import type { DemoCard, Transaction } from "./types";

// Keep the demo usable when browser storage is blocked or full, and surface it.
const reportStorageError = () => { if (typeof window !== "undefined") window.dispatchEvent(new Event("nivo-storage-error")); };
const safeStorage = {
  getItem: (name: string) => { try { return window.localStorage.getItem(name); } catch { reportStorageError(); return null; } },
  setItem: (name: string, value: string) => { try { window.localStorage.setItem(name, value); } catch { reportStorageError(); } },
  removeItem: (name: string) => { try { window.localStorage.removeItem(name); } catch { reportStorageError(); } }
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
  partialize: state => ({ balance: state.balance, card: state.card, items: state.items, balanceVisible: state.balanceVisible })
}));
