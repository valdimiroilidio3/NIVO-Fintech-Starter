"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, ArrowDownLeft, ArrowUpRight, ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { deduplicate, filterActivity, normalizedKind, toCents, transactionDateKey, type ActivityFilters, type Period } from "@/lib/financial";
import type { Transaction } from "@/lib/types";

const PAGE_SIZE = 10;
const currency = (cents: number) => new Intl.NumberFormat(undefined, { style: "currency", currency: "EUR" }).format(Math.abs(cents) / 100);
const signedAmount = (cents: number) => `${cents > 0 ? "+" : cents < 0 ? "−" : ""}${currency(cents)}`;
const dateLabel = (value: string) => {
  const key = transactionDateKey(value);
  if (!key) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${key}T12:00:00`));
};
const initialFilters = (category: string, period: Period | "all"): ActivityFilters => ({ query: "", category, period, status: category ? "completed" : "all", kind: category ? "expense" : "all", order: "newest" });

function TransactionDetails({ transaction, visible, onClose }: { transaction: Transaction | null; visible: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (transaction && dialog.current && !dialog.current.open) dialog.current.showModal();
    if (!transaction && dialog.current?.open) dialog.current.close();
  }, [transaction]);
  return <dialog ref={dialog} className="activity-dialog" onClose={onClose} aria-labelledby="transaction-details-title">
    {transaction && <>
      <div className="activity-dialog-header"><div><div className="eyebrow">DEMO TRANSACTION</div><h2 id="transaction-details-title">Transaction details</h2></div><button className="icon-button" onClick={onClose} aria-label="Close transaction details"><X size={18}/></button></div>
      <div className="activity-detail-hero"><span className={`activity-detail-icon ${transaction.amount > 0 ? "incoming" : ""}`}>{transaction.amount > 0 ? <ArrowDownLeft size={20}/> : <ArrowUpRight size={20}/>}</span><strong>{transaction.merchant}</strong><span className="activity-detail-amount">{visible ? signedAmount(toCents(transaction.amount)) : "••••••"}</span><span className={`activity-status ${transaction.status}`}><i/> {transaction.status}</span></div>
      <dl className="activity-details-list"><div><dt>Date</dt><dd>{dateLabel(transaction.date)}</dd></div><div><dt>Category</dt><dd>{transaction.category || "Other"}</dd></div><div><dt>Type</dt><dd className="capitalize">{normalizedKind(transaction)}</dd></div><div><dt>Currency</dt><dd>{transaction.currency}</dd></div><div><dt>Reference</dt><dd className="reference">{transaction.id}</dd></div></dl>
      {!transactionDateKey(transaction.date) && <p className="activity-detail-note">The original demo entry has no reliable date. It is excluded from date-filtered results.</p>}
      <p className="activity-detail-note">Simulated activity stored in this browser. No real money was moved.</p>
      <button className="secondary-button activity-close" onClick={onClose}>Close</button>
    </>}
  </dialog>;
}

export default function ActivityCenter({ items, visible, now, initialCategory, initialPeriod }: { items: Transaction[]; visible: boolean; now: Date; initialCategory: string; initialPeriod: Period | "all" }) {
  const [filters, setFilters] = useState<ActivityFilters>(() => initialFilters(initialCategory, initialPeriod));
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const categories = useMemo(() => Array.from(new Set(deduplicate(items).map(item => item.category).filter(Boolean))).sort((a, b) => a.localeCompare(b)), [items]);
  const filtered = useMemo(() => filterActivity(items, filters, now), [items, filters, now]);
  const current = filtered.slice(0, limit);
  const changed = filters.query !== "" || filters.category !== "" || filters.status !== "all" || filters.kind !== "all" || filters.period !== "all" || filters.order !== "newest";
  const update = (change: Partial<ActivityFilters>) => { setFilters(previous => ({ ...previous, ...change })); setLimit(PAGE_SIZE); };
  const clear = () => { setFilters(initialFilters("", "all")); setLimit(PAGE_SIZE); };

  return <>
    <section className="activity-shell" aria-labelledby="activity-list-title">
      <div className="activity-intro"><div><span className="eyebrow">TRANSACTION HISTORY</span><h2 id="activity-list-title">Your activity</h2><p>Find and explore your demo transactions.</p></div><div className="activity-count"><span>MATCHING</span><strong>{filtered.length}</strong><small>{filtered.length === 1 ? "transaction" : "transactions"}</small></div></div>
      <div className="activity-filters" aria-label="Transaction filters">
        <div className="activity-search"><Search size={17}/><label htmlFor="transaction-search" className="sr-only">Search transactions</label><input id="transaction-search" value={filters.query} onChange={event => update({ query: event.target.value })} placeholder="Search name, category or status"/></div>
        <div className="activity-filter-grid">
          <label><span>Period</span><span className="select-wrap"><select value={filters.period} onChange={event => update({ period: event.target.value === "all" ? "all" : Number(event.target.value) as Period })}><option value="all">All dates</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select><ChevronDown size={14}/></span></label>
          <label><span>Category</span><span className="select-wrap"><select value={filters.category} onChange={event => update({ category: event.target.value })}><option value="">All categories</option>{categories.map(category => <option key={category} value={category}>{category}</option>)}</select><ChevronDown size={14}/></span></label>
          <label><span>Status</span><span className="select-wrap"><select value={filters.status} onChange={event => update({ status: event.target.value as ActivityFilters["status"] })}><option value="all">All statuses</option><option value="completed">Completed</option><option value="pending">Pending</option><option value="failed">Failed</option></select><ChevronDown size={14}/></span></label>
          <label><span>Type</span><span className="select-wrap"><select value={filters.kind} onChange={event => update({ kind: event.target.value as ActivityFilters["kind"] })}><option value="all">All types</option><option value="income">Income</option><option value="expense">Expense</option><option value="transfer">Transfer</option></select><ChevronDown size={14}/></span></label>
        </div>
      </div>
      <div className="activity-results-bar"><div aria-live="polite"><SlidersHorizontal size={15}/><span>{filtered.length} {filtered.length === 1 ? "result" : "results"}</span>{changed && <button onClick={clear}>Clear filters</button>}</div><label><span>Sort</span><select value={filters.order} onChange={event => update({ order: event.target.value as ActivityFilters["order"] })}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label></div>
      {current.length ? <ul className="activity-list">{current.map(item => <li key={item.id}><button className="activity-item" onClick={() => setSelected(item)} aria-label={`View transaction details: ${item.merchant}, ${item.category || "Other"}, ${dateLabel(item.date)}, ${item.status}, ${visible ? signedAmount(toCents(item.amount)) : "amount hidden"}`}>
        <span className={`activity-item-icon ${item.amount > 0 ? "incoming" : ""}`} aria-hidden="true">{item.initials}</span>
        <span className="activity-item-name"><strong>{item.merchant}</strong><small>{item.category || "Other"} <span aria-hidden="true">·</span> {dateLabel(item.date)}</small></span>
        <span className={`activity-status ${item.status}`}><i/>{item.status}</span>
        <span className="activity-item-value"><strong>{visible ? signedAmount(toCents(item.amount)) : "••••"}</strong><small>{item.amount > 0 ? "Incoming" : "Outgoing"}</small></span>
        <span className="activity-item-arrow" aria-hidden="true">↗</span>
      </button></li>)}</ul> : <div className="activity-empty"><span><Activity size={21}/></span><strong>{changed ? "No matching transactions" : "No activity yet"}</strong><p>{changed ? "Try adjusting your search or filters." : "Your demo transactions will appear here."}</p>{changed && <button onClick={clear}>Clear all filters</button>}</div>}
      {filtered.length > limit && <div className="activity-more"><span>Showing {current.length} of {filtered.length}</span><button className="secondary-button" onClick={() => setLimit(previous => previous + PAGE_SIZE)}>Show more</button></div>}
      <p className="activity-footnote">Demo data only. Pending and failed transactions are not counted in dashboard totals. Date filters exclude transactions without a reliable date.</p>
    </section>
    <TransactionDetails transaction={selected} visible={visible} onClose={() => setSelected(null)}/>
  </>;
}
