# NIVO — Fintech Prototype

Mobile-first fintech dashboard concept built with Next.js App Router, TypeScript, Tailwind CSS, Zustand, Zod, and Recharts.

## Status
Phase 1 foundation scaffold. The included UI is a functional demo shell; all financial actions are simulated and must not be represented as real-money operations.

## Requirements
- Node.js 20.9+
- pnpm (recommended) or npm

## Run
```bash
pnpm install
pnpm dev
```
Open http://localhost:3000.

## Phase 1 includes
- Original NIVO visual direction and responsive app shell.
- Sidebar navigation and mobile navigation.
- Dashboard with demo balance, card, quick actions, transactions, and portfolio summary.
- Typed demo domain models and seeded demo data.
- Local demo persistence for card freeze state and balance visibility.
- Explicit demo-mode labeling.

## Important
No bank, card issuer, crypto exchange, custody provider, or identity provider is connected. Transfers and card controls are simulations only. Do not use real personal, banking, or payment data.
