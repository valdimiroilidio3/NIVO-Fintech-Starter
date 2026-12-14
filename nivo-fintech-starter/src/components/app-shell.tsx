"use client";

import { useState } from "react";
import {
  ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Bell, Bitcoin, ChevronDown,
  CircleHelp, CreditCard, Eye, EyeOff, Home, LayoutGrid, LockKeyhole,
  LogOut, MoreHorizontal, Plus, Search, Settings2, ShieldCheck, Snowflake,
  Wallet, X, ChartNoAxesCombined
} from "lucide-react";
import { assets, chartData } from "@/lib/demo-data";
import { useDemoStore } from "@/lib/demo-store";

const money = (value: number) => new Intl.NumberFormat("en-IE", {
  style: "currency", currency: "EUR", maximumFractionDigits: 2
}).format(value);

const navGroups = [
  { title: "OVERVIEW", links: [{ label: "Home", icon: Home }, { label: "Cards", icon: CreditCard }, { label: "Activity", icon: ArrowLeftRight }, { label: "Crypto", icon: Bitcoin }] },
  { title: "PREFERENCES", links: [{ label: "Settings", icon: Settings2 }, { label: "Security", icon: ShieldCheck }, { label: "Help center", icon: CircleHelp }] }
];

export default function AppShell() {
  const [active, setActive] = useState("Home");
  const [transferOpen, setTransferOpen] = useState(false);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("25");
  const [notice, setNotice] = useState("");
  const balance = useDemoStore((s) => s.balance);
  const card = useDemoStore((s) => s.card);
  const items = useDemoStore((s) => s.items);
  const balanceVisible = useDemoStore((s) => s.balanceVisible);
  const toggleBalance = useDemoStore((s) => s.toggleBalance);
  const toggleCardFrozen = useDemoStore((s) => s.toggleCardFrozen);
  const simulateTransfer = useDemoStore((s) => s.simulateTransfer);

  function sendDemoTransfer() {
    const result = simulateTransfer(recipient, Number(amount));
    setNotice(result.message);
    if (result.ok) { setTransferOpen(false); setRecipient(""); }
  }

  return (
    <main className="min-h-screen p-3 md:p-6 xl:p-8">
      <div className="mx-auto flex min-h-[calc(100vh-24px)] max-w-[1600px] overflow-hidden rounded-[28px] border border-white bg-white shadow-soft md:min-h-[calc(100vh-48px)]">
        <aside className="hidden w-[230px] shrink-0 flex-col border-r border-nivo-line bg-white p-6 lg:flex">
          <button className="mb-10 flex items-center gap-2 text-left" onClick={() => setActive("Home")} aria-label="NIVO home">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-nivo-lime font-black text-nivo-forest">N</span>
            <span className="text-xl font-black tracking-[-0.06em]">nivo<span className="text-nivo-forest">.</span></span>
          </button>
          {navGroups.map((group) => (
            <div className="mb-8" key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-nivo-muted">{group.title}</p>
              <nav className="space-y-1">
                {group.links.map(({ label, icon: Icon }) => (
                  <button key={label} onClick={() => setActive(label)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${active === label ? "bg-nivo-forest text-white" : "text-slate-500 hover:bg-nivo-cloud hover:text-nivo-forest"}`}>
                    <Icon size={17} strokeWidth={1.8}/>{label}
                  </button>
                ))}
              </nav>
            </div>
          ))}
          <div className="mt-auto rounded-2xl bg-nivo-cloud p-4">
            <div className="mb-2 flex items-center gap-2 text-nivo-forest"><ShieldCheck size={17}/><span className="text-xs font-bold">Demo environment</span></div>
            <p className="text-xs leading-5 text-slate-500">All balances and operations are simulated. No real money moves.</p>
          </div>
        </aside>

        <section className="min-w-0 flex-1 bg-[#FAFCF8]">
          <header className="flex items-center justify-between border-b border-nivo-line bg-white/80 px-5 py-4 backdrop-blur md:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-nivo-lime font-black text-nivo-forest">N</span>
              <span className="text-xl font-black tracking-[-0.06em]">nivo.</span>
            </div>
            <div className="hidden items-center gap-2 text-sm text-slate-400 md:flex"><span>Workspace</span><span>/</span><span className="font-semibold text-nivo-ink">{active}</span></div>
            <div className="flex items-center gap-3">
              <span className="hidden rounded-full bg-nivo-cloud px-3 py-1.5 text-[11px] font-bold text-nivo-forest sm:inline-flex">● DEMO MODE</span>
              <button className="relative grid h-10 w-10 place-items-center rounded-full border border-nivo-line bg-white text-slate-600" aria-label="Notifications"><Bell size={17}/><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-nivo-lime"/></button>
              <button className="flex items-center gap-2 rounded-full border border-nivo-line bg-white py-1.5 pl-1.5 pr-3">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-nivo-forest text-[10px] font-bold text-white">CM</span>
                <span className="hidden text-xs font-semibold sm:inline">Chelton</span><ChevronDown size={13}/>
              </button>
            </div>
          </header>

          <div className="p-4 pb-24 md:p-8 md:pb-8">
            {active !== "Home" && (
              <div className="mb-5 flex items-start justify-between rounded-2xl border border-nivo-line bg-white p-5">
                <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-nivo-muted">NIVO workspace</p><h2 className="mt-1 text-2xl font-bold">{active}</h2><p className="mt-1 text-sm text-slate-500">This module is part of the phase-one navigation scaffold.</p></div>
                <button onClick={() => setActive("Home")} className="rounded-xl border border-nivo-line p-2" aria-label="Back to home"><X size={16}/></button>
              </div>
            )}

            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.17em] text-nivo-muted">Monday, October 12, 2026</p><h1 className="text-3xl font-bold tracking-[-0.055em] md:text-[38px]">Your money, <span className="text-nivo-muted">in motion.</span></h1><p className="mt-2 text-sm text-slate-500">Here&apos;s your financial overview.</p></div>
              <button onClick={() => setTransferOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-full bg-nivo-forest px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0b4b3c]"><ArrowUpRight size={16}/> New transfer</button>
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.35fr_0.9fr_0.8fr]">
              <div className="space-y-5">
                <div className="rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-nivo-line md:p-6">
                  <div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-500">Total balance <span className="ml-1 rounded-full bg-nivo-cloud px-2 py-1 text-[10px] text-nivo-forest">DEMO</span></p><button onClick={toggleBalance} className="rounded-full border border-nivo-line p-2 text-slate-500" aria-label={balanceVisible ? "Hide balance" : "Show balance"}>{balanceVisible ? <Eye size={16}/> : <EyeOff size={16}/>}</button></div>
                  <div className="mt-3 flex items-baseline gap-2"><p className="text-4xl font-bold tracking-[-0.06em] md:text-5xl">{balanceVisible ? money(balance) : "••••••"}</p><span className="text-xs font-semibold text-slate-400">EUR</span></div>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button onClick={() => setTransferOpen(true)} className="flex items-center gap-3 rounded-2xl bg-nivo-cloud p-3 text-left transition hover:bg-nivo-lime/40"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-nivo-forest"><ArrowUpRight size={17}/></span><span><b className="block text-xs">Send</b><small className="text-slate-500">Transfer money</small></span></button>
                    <button onClick={() => setNotice("Add money is a demo placeholder. No bank connection is configured.")} className="flex items-center gap-3 rounded-2xl bg-nivo-cloud p-3 text-left transition hover:bg-nivo-lime/40"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-nivo-forest"><Plus size={17}/></span><span><b className="block text-xs">Add money</b><small className="text-slate-500">Top up wallet</small></span></button>
                  </div>
                </div>

                <div className="rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-nivo-line md:p-6">
                  <div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold">Recent activity</h2><p className="mt-1 text-xs text-slate-400">Your latest demo transactions</p></div><button onClick={() => setActive("Activity")} className="text-xs font-bold text-nivo-forest">View all ↗</button></div>
                  <div className="space-y-1">
                    {items.slice(0, 5).map((item) => (
                      <div key={item.id} className="flex items-center gap-3 rounded-xl py-3">
                        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold ${item.amount > 0 ? "bg-nivo-lime/40 text-nivo-forest" : "bg-slate-100 text-slate-600"}`}>{item.initials}</span>
                        <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.merchant}</p><p className="mt-1 text-xs text-slate-400">{item.category} · {item.date}</p></div>
                        <div className="text-right"><p className={`text-sm font-bold ${item.amount > 0 ? "text-nivo-forest" : "text-nivo-ink"}`}>{item.amount > 0 ? "+" : "−"}{money(Math.abs(item.amount))}</p><p className="mt-1 text-[10px] capitalize text-slate-400">{item.status}</p></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="relative min-h-[220px] overflow-hidden rounded-[24px] bg-nivo-lime p-5 text-nivo-forest md:p-6">
                  <div className="absolute -right-14 -top-16 h-56 w-56 rounded-full border-[30px] border-white/20"/><div className="absolute -right-3 top-12 h-32 w-32 rounded-full border-[18px] border-nivo-forest/10"/>
                  <div className="relative flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.14em]">NIVO virtual</p><p className="mt-1 text-xs opacity-70">Everyday card</p></div><span className="text-xl font-black italic tracking-tight">nivo.</span></div>
                  <div className="relative mt-8 flex items-center gap-2"><span className="h-7 w-9 rounded-md border border-nivo-forest/30 bg-white/40"/><span className="text-xs">•••• •••• •••• {card.lastFour}</span></div>
                  <div className="relative mt-5 flex items-end justify-between"><div><p className="text-[9px] uppercase tracking-widest opacity-60">Card holder</p><p className="mt-1 text-xs font-bold">{card.holder}</p></div><div className="text-right"><p className="text-[9px] uppercase tracking-widest opacity-60">Expires</p><p className="mt-1 text-xs font-bold">{card.expiry}</p></div></div>
                  {card.frozen && <div className="absolute inset-0 grid place-items-center bg-nivo-forest/75 text-white backdrop-blur-[2px]"><div className="text-center"><Snowflake size={28} className="mx-auto mb-2"/><p className="font-bold">Card frozen</p></div></div>}
                </div>
                <div className="rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-nivo-line">
                  <div className="flex items-center justify-between"><div><h2 className="font-bold">Card controls</h2><p className="mt-1 text-xs text-slate-400">Demo card only</p></div><CreditCard className="text-nivo-forest" size={20}/></div>
                  <button onClick={toggleCardFrozen} className={`mt-5 flex w-full items-center justify-between rounded-xl border p-3 text-sm font-semibold ${card.frozen ? "border-orange-200 bg-orange-50 text-orange-800" : "border-nivo-line text-nivo-ink"}`}><span className="flex items-center gap-2"><Snowflake size={16}/>{card.frozen ? "Unfreeze card" : "Freeze card"}</span><span className={`h-5 w-9 rounded-full p-0.5 ${card.frozen ? "bg-orange-400" : "bg-nivo-forest"}`}><span className={`block h-4 w-4 rounded-full bg-white transition ${card.frozen ? "translate-x-0" : "translate-x-4"}`}/></span></button>
                </div>
                <div className="rounded-[24px] bg-nivo-forest p-5 text-white">
                  <div className="flex items-center justify-between"><div><p className="text-xs text-white/60">Crypto portfolio</p><p className="mt-2 text-2xl font-bold">{money(assets.reduce((sum, a) => sum + a.valueEur, 0))}</p></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-nivo-lime text-nivo-forest"><Bitcoin size={20}/></span></div>
                  <div className="mt-5 space-y-3">{assets.slice(0, 2).map((asset) => <div key={asset.symbol} className="flex items-center justify-between"><div><span className="text-sm font-semibold">{asset.symbol}</span><span className="ml-2 text-xs text-white/50">{asset.name}</span></div><div className="text-right"><p className="text-sm font-semibold">{money(asset.valueEur)}</p><p className={`text-[10px] ${asset.changePercent >= 0 ? "text-nivo-lime" : "text-rose-300"}`}>{asset.changePercent > 0 ? "+" : ""}{asset.changePercent}% <span className="text-white/40">demo</span></p></div></div>)}</div>
                  <button onClick={() => setActive("Crypto")} className="mt-5 w-full rounded-xl bg-white/10 py-3 text-xs font-bold hover:bg-white/15">Explore portfolio ↗</button>
                </div>
              </div>

              <div className="space-y-5 xl:col-span-1">
                <div className="rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-nivo-line">
                  <div className="flex items-center justify-between"><div><h2 className="font-bold">Balance trend</h2><p className="mt-1 text-xs text-slate-400">Illustrative demo data</p></div><ChartNoAxesCombined size={18} className="text-nivo-forest"/></div>
                  <div className="mt-6 flex h-[150px] items-end gap-2">{chartData.map((point, index) => <div key={point.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div title={`${point.day}: ${money(point.value)}`} className={`w-full rounded-t-md ${index === chartData.length - 1 ? "bg-nivo-lime" : "bg-nivo-forest/10"}`} style={{ height: `${(point.value / 8000) * 100}%` }}/><span className="text-[10px] text-slate-400">{point.day}</span></div>)}</div>
                  <p className="mt-4 rounded-xl bg-nivo-cloud p-3 text-xs leading-5 text-slate-500">This chart uses sample values and does not represent verified account performance.</p>
                </div>
                <div className="rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-nivo-line">
                  <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Shortcuts</h2><MoreHorizontal size={18} className="text-slate-400"/></div>
                  <div className="grid grid-cols-2 gap-3">
                    {[{label:"Cards",icon:CreditCard},{label:"Crypto",icon:Bitcoin},{label:"Activity",icon:ArrowLeftRight},{label:"Security",icon:LockKeyhole}].map(({label,icon:Icon})=><button key={label} onClick={()=>setActive(label==="Security"?"Security":label==="Activity"?"Activity":label)} className="flex flex-col items-start gap-4 rounded-2xl border border-nivo-line p-3 text-left transition hover:border-nivo-lime hover:bg-nivo-cloud"><Icon size={19} className="text-nivo-forest"/><span className="text-xs font-semibold">{label}<span className="ml-1 text-nivo-muted">↗</span></span></button>)}
                  </div>
                </div>
              </div>
            </div>
            {notice && <div role="status" className="fixed bottom-20 left-4 right-4 z-40 mx-auto max-w-lg rounded-2xl bg-nivo-forest px-4 py-3 text-sm text-white shadow-xl md:bottom-6"><div className="flex items-start justify-between gap-3"><span>{notice}</span><button onClick={()=>setNotice("")} aria-label="Dismiss notification"><X size={16}/></button></div></div>}
          </div>
        </section>
      </div>

      <nav className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-2xl border border-nivo-line bg-white/95 p-2 shadow-lg backdrop-blur lg:hidden">
        {[{label:"Home",icon:Home},{label:"Cards",icon:CreditCard},{label:"Activity",icon:ArrowLeftRight},{label:"Crypto",icon:Bitcoin},{label:"Settings",icon:LayoutGrid}].map(({label,icon:Icon})=><button key={label} onClick={()=>setActive(label)} className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-semibold ${active===label?"bg-nivo-lime/50 text-nivo-forest":"text-slate-400"}`}><Icon size={18}/>{label}</button>)}
      </nav>

      {transferOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-nivo-forest/35 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="transfer-title">
        <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl">
          <div className="mb-6 flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.15em] text-nivo-muted">Demo workflow</p><h2 id="transfer-title" className="mt-1 text-2xl font-bold">New transfer</h2><p className="mt-1 text-sm text-slate-500">No real money will be moved.</p></div><button onClick={()=>{setTransferOpen(false);setNotice("");}} className="rounded-full border border-nivo-line p-2" aria-label="Close transfer"><X size={17}/></button></div>
          <label className="mb-2 block text-xs font-bold text-slate-600" htmlFor="recipient">Recipient name</label><input id="recipient" value={recipient} onChange={e=>setRecipient(e.target.value)} placeholder="e.g. Alex Morgan" className="mb-4 w-full rounded-xl border border-nivo-line px-4 py-3 text-sm outline-none focus:border-nivo-forest"/>
          <label className="mb-2 block text-xs font-bold text-slate-600" htmlFor="amount">Amount (EUR)</label><input id="amount" type="number" min="0.01" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} className="w-full rounded-xl border border-nivo-line px-4 py-3 text-sm outline-none focus:border-nivo-forest"/>
          <div className="my-5 flex items-center justify-between rounded-xl bg-nivo-cloud p-4"><span className="text-sm text-slate-500">Available demo balance</span><b>{money(balance)}</b></div>
          <button onClick={sendDemoTransfer} className="w-full rounded-full bg-nivo-forest py-3.5 text-sm font-bold text-white hover:bg-[#0b4b3c]">Confirm demo transfer</button>
          {notice && <p role="status" className="mt-3 text-sm text-nivo-forest">{notice}</p>}
        </div>
      </div>}
    </main>
  );
}
