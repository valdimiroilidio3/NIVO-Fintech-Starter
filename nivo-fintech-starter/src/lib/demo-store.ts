"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { initialBalance, initialCard, transactions as seedTransactions } from "./demo-data";
import type { DemoCard, Transaction } from "./types";

type DemoState = {
  balance: number;
  card: DemoCard;
  items: Transaction[];
  balanceVisible: boolean;
  toggleBalance: () => void;
  toggleCardFrozen: () => void;
  simulateTransfer: (recipient: string, amount: number) => { ok: boolean; message: string };
};

export const useDemoStore = create<DemoState>()(
  persist(
    (set, get) => ({
      balance: initialBalance,
      card: initialCard,
      items: seedTransactions,
      balanceVisible: true,
      toggleBalance: () => set((state) => ({ balanceVisible: !state.balanceVisible })),
      toggleCardFrozen: () => set((state) => ({ card: { ...state.card, frozen: !state.card.frozen } })),
      simulateTransfer: (recipient, amount) => {
        const { balance, items } = get();
        if (!recipient.trim()) return { ok: false, message: "Enter a recipient." };
        if (!Number.isFinite(amount) || amount <= 0) return { ok: false, message: "Enter a valid amount." };
        if (amount > balance) return { ok: false, message: "Insufficient demo balance." };

        const entry: Transaction = {
          id: `demo_${Date.now()}`,
          merchant: `Transfer to ${recipient.trim()}`,
          category: "Transfer",
          date: "Just now",
          amount: -amount,
          currency: "EUR",
          kind: "transfer",
          status: "completed",
          initials: recipient.trim().slice(0, 1).toUpperCase()
        };

        set({ balance: Math.round((balance - amount) * 100) / 100, items: [entry, ...items] });
        return { ok: true, message: "Demo transfer recorded. No real money was moved." };
      }
    }),
    {
      name: "nivo-demo-state-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        balance: state.balance,
        card: state.card,
        items: state.items,
        balanceVisible: state.balanceVisible
      })
    }
  )
);
