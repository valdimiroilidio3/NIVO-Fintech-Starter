# NIVO — Fintech Prototype

A Next.js App Router financial dashboard using TypeScript, Tailwind CSS, Zustand, Recharts and Lucide.

## Demo only

**All balances, cards, holdings and transactions are simulated.** No bank, card issuer, crypto exchange, payment service, identity provider or backend is connected. Do not enter real personal, banking or payment information. A demo transfer only changes this browser's local demo data; add money is not available.

The single-page workspace uses in-page navigation rather than separate account or transaction routes. Card freeze, transfers and balance visibility are persisted locally where browser storage is available. If saved demo data is unreadable or malformed, the dashboard opens in memory, shows a warning, and does not overwrite the original stored value; changes in that session are not saved. A warning also appears if browser storage is unavailable. There is no authentication or account ownership model.

## Activity workspace

Search and filter the local transaction history by period, category, status and type. Results can be sorted by date and loaded in batches; select a transaction to inspect its simulated details. Opening a spending category from the dashboard carries over the selected period and shows completed expenses in that category. Undated legacy records appear under “All dates” only. The visibility preference also hides amounts in the activity list and details.

## Dashboard calculations

- The available EUR balance is the existing demo wallet balance, separate from illustrative crypto holdings. The seed balance is an opening fixture, not a sum of the displayed transaction history.
- New demo fixtures receive dates when the local demo is created; those dates and transactions persist in local storage. Pre-existing transactions with ambiguous labels such as “Yesterday” remain visible, but have no reliable date and are excluded from date-based totals and charts. They are never assigned invented dates.
- The 7-, 30- and 90-day periods include today and use local calendar dates. Income, expenses, net cash flow, chart bars and category breakdowns all use the same deduplicated transactions. Only completed, correctly signed EUR income and expenses count. Pending and failed entries and transfers are excluded. For legacy fixtures, a `Transfer` category takes precedence over the older `income` type.
- Aggregations and demo transfers are calculated in integer cents. Net cash flow is income minus expenses, not savings. There is no currency conversion, historical-balance comparison, fraud detection or financial advice.
- The financial visibility control hides amounts in the dashboard, chart, transaction list, demo transfer dialog and portfolio. It is a display preference, not a security control.

## Run and validate

Node.js 20.9 or later is required.

```bash
npm ci
npm run dev
npm test
npm run typecheck
npm run build
```

There is no lint script or lint configuration in this starter. The tests cover date windows, statuses, transfers, duplicate IDs, empty periods, money parsing and integer-cent totals.

### Production startup regression test

The browser test checks hydration in Portuguese and English, saved data, storage failures, and the no-JavaScript fallback. Install Chromium with `npx playwright-core install chromium` (and its system dependencies), then in separate terminals run:

```bash
npm run build
npm start
npm run test:browser
```

Set `CHROMIUM_EXECUTABLE` to use an existing Chromium binary and `NIVO_TEST_URL` to test a different local server. The browser tests modify local storage on the test origin, so use an isolated test server.
