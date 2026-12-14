"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Activity, ArrowDownLeft, ArrowDownUp, ArrowRight, ArrowUpRight, Bell, Bitcoin, Check, ChevronDown, ChevronRight, CircleHelp, CreditCard, Eye, EyeOff, Home, Info, LayoutGrid, LockKeyhole, Plus, Search, Settings2, ShieldCheck, Snowflake, Wallet, X, type LucideIcon } from "lucide-react";
import { assets } from "@/lib/demo-data";
import { useDemoStore } from "@/lib/demo-store";
import { calculateOverview, transactionDateKey, toCents, type Period } from "@/lib/financial";
import type { Transaction } from "@/lib/types";

type Page = "Home" | "Cards" | "Activity" | "Crypto" | "Settings" | "Security" | "Help center";
const mainNav: { label: Page; icon: LucideIcon }[] = [
  { label: "Home", icon: Home }, { label: "Cards", icon: CreditCard },
  { label: "Activity", icon: ArrowDownUp }, { label: "Crypto", icon: Bitcoin }
];
const settingsNav: { label: Page; icon: LucideIcon }[] = [
  { label: "Settings", icon: Settings2 }, { label: "Security", icon: ShieldCheck }, { label: "Help center", icon: CircleHelp }
];
const mobileNav: { label: Page; icon: LucideIcon }[] = [...mainNav, { label: "Settings", icon: LayoutGrid }];
const fmt = (cents: number, currency = "EUR") => new Intl.NumberFormat(undefined, { style: "currency", currency, minimumFractionDigits: 2 }).format(cents / 100);
const signed = (cents: number) => `${cents > 0 ? "+" : cents < 0 ? "−" : ""}${fmt(Math.abs(cents))}`;
const shortDate = (date: string) => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(`${date}T12:00:00`));
const prettyDate = (date: string) => { const key = transactionDateKey(date); return key ? shortDate(key) : "Date unavailable"; };

function IconButton({ label, onClick, children, expanded }: { label: string; onClick: () => void; children: React.ReactNode; expanded?: boolean }) {
  return <button type="button" className="icon-button" aria-label={label} aria-expanded={expanded} onClick={onClick}>{children}</button>;
}
function SectionHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="section-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</div>;
}
function Metric({ label, value, icon: Icon, detail, accent }: { label: string; value: string; icon: LucideIcon; detail: string; accent?: boolean }) {
  return <article className={`metric-card ${accent ? "metric-accent" : ""}`}><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={17}/></span></div><div className="metric-value">{value}</div><div className="metric-detail">{detail}</div></article>;
}
function TransactionRows({ items, visible, emptyMessage = "No transactions to show." }: { items: Transaction[]; visible: boolean; emptyMessage?: string }) {
  if (!items.length) return <div className="empty-state"><Activity size={20}/><p>{emptyMessage}</p></div>;
  return <div className="transactions">{items.map(item => <div className="transaction" key={item.id}>
    <div className={`transaction-icon ${item.amount > 0 ? "incoming" : ""}`} aria-hidden="true">{item.initials}</div>
    <div className="transaction-name"><strong>{item.merchant}</strong><span>{item.category} <span aria-hidden="true">·</span> {prettyDate(item.date)} <span className="mobile-status"> · {item.status}</span></span></div>
    <div className="transaction-status"><span className={`status-dot ${item.status}`}/>{item.status}</div>
    <div className="transaction-amount"><strong>{visible ? signed(toCents(item.amount)) : "••••"}</strong><span>{item.amount > 0 ? "Incoming" : "Outgoing"}</span></div>
  </div>)}</div>;
}

export default function AppShell() {
  const [active, setActive] = useState<Page>("Home");
  const [period, setPeriod] = useState<Period>(30);
  const [transferOpen, setTransferOpen] = useState(false);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("25.00");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [ready, setReady] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const [today, setToday] = useState<Date | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const balance = useDemoStore(s => s.balance);
  const card = useDemoStore(s => s.card);
  const items = useDemoStore(s => s.items);
  const balanceVisible = useDemoStore(s => s.balanceVisible);
  const toggleBalance = useDemoStore(s => s.toggleBalance);
  const toggleCardFrozen = useDemoStore(s => s.toggleCardFrozen);
  const simulateTransfer = useDemoStore(s => s.simulateTransfer);

  useEffect(() => {
    const onStorageError = () => setStorageWarning(true);
    window.addEventListener("nivo-storage-error", onStorageError);
    // Persist the initial fixture dates the first time, rather than regenerating them on every reload.
    try { const saved = localStorage.getItem("nivo-demo-state-v1"); if (saved) JSON.parse(saved); else useDemoStore.setState({ items: useDemoStore.getState().items }); }
    catch { setStorageWarning(true); }
    setToday(new Date());
    setReady(true);
    return () => window.removeEventListener("nivo-storage-error", onStorageError);
  }, []);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (transferOpen && !dialog.open) dialog.showModal();
    if (!transferOpen && dialog.open) dialog.close();
  }, [transferOpen]);
  const overview = useMemo(() => calculateOverview(items, period, today || new Date()), [items, period, today]);
  const activityItems = useMemo(() => overview.sorted.filter(item => (!category || item.category === category) && `${item.merchant} ${item.category} ${item.status}`.toLowerCase().includes(query.toLowerCase().trim())), [overview.sorted, query, category]);
  const value = (cents: number) => balanceVisible ? fmt(cents) : "••••••";
  const go = (page: Page) => { setActive(page); setNotificationsOpen(false); setProfileOpen(false); window.scrollTo({ top: 0, behavior: "auto" }); };
  const openActivity = (selectedCategory = "") => { setCategory(selectedCategory); setQuery(""); go("Activity"); };
  const openTransfer = () => { setFormError(""); setTransferOpen(true); };
  const sendDemoTransfer = () => {
    const result = simulateTransfer(recipient, amount);
    if (!result.ok) { setFormError(result.message); return; }
    setTransferOpen(false); setRecipient(""); setFormError(""); setNotice(result.message);
    setToday(new Date());
  };
  const periodLabel = `Last ${period} days`;
  const nowLabel = today ? new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(today) : "";

  return <div className="app-frame">
    <aside className="sidebar" aria-label="Main navigation">
      <button className="brand" onClick={() => go("Home")} aria-label="NIVO home"><span className="brand-mark">n</span><span>nivo<span className="brand-dot">.</span></span></button>
      <div className="workspace-label">YOUR WORKSPACE <span>01</span></div>
      <nav aria-label="Overview"><p className="nav-caption">MENU</p>{mainNav.map(({label, icon: Icon}) => <button key={label} onClick={() => go(label)} aria-current={active === label ? "page" : undefined} className={`nav-item ${active === label ? "active" : ""}`}><Icon size={18}/><span>{label === "Home" ? "Overview" : label}</span>{active === label && <span className="nav-active-dot"/>}</button>)}</nav>
      <nav aria-label="Preferences" className="preferences-nav"><p className="nav-caption">GENERAL</p>{settingsNav.map(({label, icon: Icon}) => <button key={label} onClick={() => go(label)} aria-current={active === label ? "page" : undefined} className={`nav-item ${active === label ? "active" : ""}`}><Icon size={18}/><span>{label}</span></button>)}</nav>
      <div className="sidebar-footer"><span className="footer-shield"><ShieldCheck size={17}/></span><div><strong>Demo environment</strong><p>Simulated money, real clarity.</p></div></div>
    </aside>
    <div className="main-shell">
      <header className="topbar">
        <div className="mobile-brand"><span className="brand-mark">n</span><strong>nivo<span className="brand-dot">.</span></strong></div>
        <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14}/><strong>{active === "Home" ? "Overview" : active}</strong></div>
        <div className="header-actions"><span className="demo-pill"><span/> DEMO MODE</span>
          <div className="popover-wrap"><IconButton label="Notifications" expanded={notificationsOpen} onClick={() => {setNotificationsOpen(!notificationsOpen);setProfileOpen(false);}}><Bell size={18}/></IconButton>{notificationsOpen && <div className="popover"><strong>Notifications</strong><p>No notifications yet. Your demo activity appears in the dashboard.</p><button onClick={() => openActivity()}>View activity <ArrowRight size={14}/></button></div>}</div>
          <div className="header-divider"/>
          <div className="popover-wrap"><button className="profile-button" onClick={() => {setProfileOpen(!profileOpen);setNotificationsOpen(false);}} aria-expanded={profileOpen} aria-label="Demo profile"><span className="avatar">N</span><span className="profile-text"><strong>Demo profile</strong><small>Personal workspace</small></span><ChevronDown size={15}/></button>{profileOpen && <div className="popover profile-popover"><strong>Demo profile</strong><p>No account or authentication is connected.</p><button onClick={() => go("Settings")}>Workspace settings <ArrowRight size={14}/></button></div>}</div>
        </div>
      </header>
      <main className="main-content" id="main-content">
        {!ready ? <div className="loading-state" role="status"><span className="loading-dot"/> Loading your demo workspace…</div> : <>
          {storageWarning && <div className="inline-warning" role="status">Demo storage could not be read or written. Changes may not persist.</div>}
          {active === "Home" ? <>
            <div className="welcome"><div><div className="welcome-date"><span className="date-dot"/>{nowLabel}</div><h1>Your money, <em>made clear.</em></h1><p>Welcome to your financial overview. Everything in one place.</p></div><button className="primary-button" onClick={openTransfer}><ArrowUpRight size={17}/> Send money</button></div>
            <div className="overview-label"><div><span className="eyebrow">THE BIG PICTURE</span><h2>Overview <span className="demo-tag">DEMO DATA</span></h2></div><div className="period-control"><label htmlFor="period">Time period</label><select id="period" value={period} onChange={e => setPeriod(Number(e.target.value) as Period)}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select><ChevronDown size={14}/></div></div>
            <div className="metrics-grid">
              <Metric label="Available balance" value={value(toCents(balance))} icon={Wallet} detail="EUR · Demo account" accent/>
              <Metric label="Income" value={value(overview.income)} icon={ArrowDownLeft} detail={`${periodLabel} · completed`}/>
              <Metric label="Expenses" value={value(overview.expenses)} icon={ArrowUpRight} detail={`${periodLabel} · completed`}/>
              <Metric label="Net cash flow" value={balanceVisible ? signed(overview.net) : "••••••"} icon={ArrowDownUp} detail="Income minus expenses"/>
            </div>
            <div className="dashboard-grid">
              <div className="dashboard-main">
                <section className="panel chart-panel" aria-labelledby="activity-heading">
                  <div className="section-heading"><div><div className="eyebrow">YOUR CASH FLOW</div><h2 id="activity-heading">Financial activity</h2><p>Income and expenses over time</p></div><span className="period-chip">{periodLabel}</span></div>
                  <div className="chart-legend"><span><i className="legend-income"/> Income</span><span><i className="legend-expense"/> Expenses <small>(hatched)</small></span></div>
                  {!balanceVisible ? <div className="chart-empty"><EyeOff size={20}/><strong>Amounts are hidden</strong><span>Show balances to view financial activity.</span></div> : !overview.hasActivity ? <div className="chart-empty"><Activity size={21}/><strong>No completed activity</strong><span>There are no income or expense transactions in this period.</span></div> : <div className="chart-wrap" role="img" aria-label={`Financial activity, ${periodLabel}: income ${fmt(overview.income)}, expenses ${fmt(overview.expenses)}. A detailed transaction list follows.`}>
                    <ResponsiveContainer width="100%" height="100%"><BarChart data={overview.activity} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barGap={4}>
                      <defs><pattern id="expenseHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#dcead9"/><line x1="0" y1="0" x2="0" y2="6" stroke="#78a082" strokeWidth="2"/></pattern></defs>
                      <CartesianGrid vertical={false} stroke="#eaf0e9" strokeDasharray="3 4"/><XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#5c7262", fontSize: 11 }} tickFormatter={shortDate} interval={0} minTickGap={5}/><YAxis axisLine={false} tickLine={false} tick={{ fill: "#5c7262", fontSize: 10 }} tickFormatter={v => v >= 100000 ? `€${(v / 100000).toLocaleString(undefined, { maximumFractionDigits: 1 })}k` : `€${Math.round(v / 100)}`} width={47}/>
                      <Tooltip cursor={{fill:"#f4f8f2"}} formatter={(v: number, name: string) => [fmt(v), name === "income" ? "Income" : "Expenses"]} labelFormatter={(_, payload) => { const p = payload?.[0]?.payload; return p ? `${shortDate(p.date)}${p.endDate !== p.date ? ` – ${shortDate(p.endDate)}` : ""}` : ""; }} contentStyle={{border:"1px solid #e3ebe3",borderRadius:12,fontSize:12}}/>
                      <Bar dataKey="income" fill="#0d513d" radius={[4,4,0,0]} maxBarSize={20}/><Bar dataKey="expenses" fill="url(#expenseHatch)" radius={[4,4,0,0]} maxBarSize={20}/>
                    </BarChart></ResponsiveContainer></div>}
                  <div className="chart-note"><Info size={15}/><span>Completed income and expenses only. Transfers and pending activity are excluded.</span></div>
                </section>
                <section className="panel transactions-panel" aria-labelledby="recent-heading">
                  <div className="section-heading"><div><div className="eyebrow">THE LATEST</div><h2 id="recent-heading">Recent transactions</h2><p>Your most recent demo activity</p></div><button className="text-link" onClick={() => openActivity()}>View all <ArrowRight size={15}/></button></div>
                  <TransactionRows items={overview.sorted.slice(0, 5)} visible={balanceVisible}/>
                </section>
              </div>
              <div className="dashboard-side">
                <section className="panel account-panel" id="accounts"><SectionHeading eyebrow="YOUR ACCOUNTS" title="Account overview" action={<IconButton label={balanceVisible ? "Hide financial amounts" : "Show financial amounts"} onClick={toggleBalance}>{balanceVisible ? <Eye size={17}/> : <EyeOff size={17}/>}</IconButton>}/>
                  <div className="account-card"><div className="account-card-top"><span>AVAILABLE BALANCE</span><span className="account-currency">EUR</span></div><div className="account-balance">{value(toCents(balance))}</div><div className="account-card-bottom"><span><span className="account-mini-icon"><Wallet size={15}/></span> Everyday account</span><span>DEMO</span></div></div>
                  <button className="account-link" onClick={() => setAccountOpen(!accountOpen)} aria-expanded={accountOpen}><span><strong>Everyday account</strong><small>EUR · Local demo wallet</small></span><ChevronRight size={17} className={accountOpen ? "rotated" : ""}/></button>
                  {accountOpen && <div className="account-details"><div><span>Account type</span><strong>Simulated wallet</strong></div><div><span>Available</span><strong>{value(toCents(balance))}</strong></div><p>No bank account or account identifier is connected.</p></div>}
                </section>
                <section className="panel quick-panel"><SectionHeading eyebrow="MOVE WITH EASE" title="Quick actions"/><div className="quick-grid">
                  <button onClick={openTransfer}><span><ArrowUpRight size={18}/></span><strong>Send</strong><small>Demo transfer</small></button>
                  <button onClick={() => setNotice("Add money is unavailable: no bank connection is configured.")}><span><Plus size={18}/></span><strong>Add money</strong><small>Not connected</small></button>
                  <button onClick={() => go("Cards")}><span><CreditCard size={18}/></span><strong>Cards</strong><small>View card</small></button>
                  <button onClick={() => openActivity()}><span><ArrowDownUp size={18}/></span><strong>Activity</strong><small>All transactions</small></button>
                </div></section>
                <section className="panel spending-panel"><SectionHeading eyebrow="WHERE IT GOES" title="Spending breakdown" description={periodLabel}/>
                  <div className="spending-total"><span>Completed expenses</span><strong>{value(overview.expenses)}</strong></div>
                  {!balanceVisible ? <p className="muted-message">Show balances to see the breakdown.</p> : overview.spending.length === 0 ? <p className="muted-message">No completed expenses in this period.</p> : <div className="category-list">{overview.spending.map((item, index) => <button key={item.category} onClick={() => openActivity(item.category)} className="category-row" aria-label={`View ${item.category} transactions`}><span className="category-label"><span><i className={`category-dot color-${index % 4}`}/>{item.category}</span><strong>{fmt(item.cents)} <small>· {item.percentage.toFixed(0)}%</small></strong></span><span className="progress-track"><span className={`progress-fill color-${index % 4}`} style={{ width: `${item.percentage}%` }}/></span></button>)}</div>}
                </section>
                <div className="insight-card"><span className="insight-icon"><Info size={16}/></span><div><strong>A little perspective</strong><p>{overview.undated > 0 ? `${overview.undated} older demo transaction${overview.undated === 1 ? " has" : "s have"} no reliable date and ${overview.undated === 1 ? "is" : "are"} excluded from period totals.` : "Your insights are based on completed demo transactions, not financial advice."}</p></div></div>
              </div>
            </div>
            <div className="bottom-disclaimer"><ShieldCheck size={15}/> Your demo workspace is simulated. No real money is connected or moved. <span>BUILT FOR CLARITY ✳</span></div>
          </> : active === "Activity" ? <>
            <div className="page-heading"><div><div className="eyebrow">YOUR WORKSPACE / ACTIVITY</div><h1>All activity<span className="heading-dot">.</span></h1><p>Browse your locally stored demo transactions.</p></div><button className="secondary-button" onClick={() => go("Home")}>Back to overview</button></div>
            <section className="panel full-panel"><SectionHeading eyebrow="TRANSACTION HISTORY" title="Your activity" description="All statuses · all dates"/><div className="filter-row"><div className="search-box"><Search size={17}/><label htmlFor="transaction-search" className="sr-only">Search transactions</label><input id="transaction-search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search transactions"/></div>{category && <button className="filter-chip" onClick={() => setCategory("")}>Category: {category} <X size={14}/><span className="sr-only"> Clear category filter</span></button>}</div><TransactionRows items={activityItems} visible={balanceVisible} emptyMessage="No transactions match your search."/><p className="table-note">Pending and failed transactions are shown here but excluded from dashboard totals. Transfers are not counted as income or expenses.</p></section>
          </> : active === "Cards" ? <>
            <div className="page-heading"><div><div className="eyebrow">YOUR WORKSPACE / CARDS</div><h1>Your cards<span className="heading-dot">.</span></h1><p>Manage your simulated NIVO card.</p></div><button className="secondary-button" onClick={() => go("Home")}>Back to overview</button></div>
            <div className="cards-page"><section className="demo-card"><div className="card-top"><span>NIVO VIRTUAL<br/><small>EVERYDAY CARD · DEMO</small></span><b>nivo.</b></div><div className="card-chip"/><div className="card-number">•••• &nbsp; •••• &nbsp; •••• &nbsp; {card.lastFour}</div><div className="card-bottom"><span>CARD HOLDER<strong>{card.holder}</strong></span><span>EXPIRES<strong>{card.expiry}</strong></span></div>{card.frozen && <div className="card-frozen"><Snowflake size={24}/> Card frozen</div>}</section><section className="panel card-controls"><SectionHeading eyebrow="CARD SETTINGS" title="Card controls" description="Changes are stored only in this browser."/><button className="control-row" onClick={toggleCardFrozen} aria-pressed={card.frozen}><span><Snowflake size={19}/><span><strong>{card.frozen ? "Unfreeze card" : "Freeze card"}</strong><small>{card.frozen ? "This demo card is frozen" : "Temporarily pause this demo card"}</small></span></span><span className={`switch ${card.frozen ? "on" : ""}`}><i/></span></button><p className="table-note">This card is a fixture. No real card is affected.</p></section></div>
          </> : active === "Crypto" ? <>
            <div className="page-heading"><div><div className="eyebrow">YOUR WORKSPACE / CRYPTO</div><h1>Crypto portfolio<span className="heading-dot">.</span></h1><p>Illustrative demo assets, not connected to an exchange.</p></div><button className="secondary-button" onClick={() => go("Home")}>Back to overview</button></div>
            <section className="panel full-panel"><SectionHeading eyebrow="DEMO HOLDINGS" title="Portfolio" action={<IconButton label={balanceVisible ? "Hide financial amounts" : "Show financial amounts"} onClick={toggleBalance}>{balanceVisible ? <Eye size={17}/> : <EyeOff size={17}/>}</IconButton>}/><div className="portfolio-total"><span>Illustrative value in EUR</span><strong>{value(assets.reduce((sum, asset) => sum + toCents(asset.valueEur), 0))}</strong><small>Separate from available account balance</small></div>{assets.map(asset => <div className="asset-row" key={asset.symbol}><span className="asset-icon"><Bitcoin size={18}/></span><span className="asset-name"><strong>{asset.name}</strong><small>{asset.symbol}</small></span><span className="asset-value"><strong>{value(toCents(asset.valueEur))}</strong><small>{balanceVisible ? `${asset.quantity} ${asset.symbol}` : "••••"}</small></span></div>)}</section>
          </> : <>
            <div className="page-heading"><div><div className="eyebrow">YOUR WORKSPACE / {active.toUpperCase()}</div><h1>{active}<span className="heading-dot">.</span></h1><p>Demo workspace information.</p></div><button className="secondary-button" onClick={() => go("Home")}>Back to overview</button></div>
            <section className="panel full-panel"><SectionHeading eyebrow="NIVO DEMO" title={active} description={active === "Settings" ? "Manage the information shown in this local demo." : active === "Security" ? "This prototype does not connect to a financial institution." : "About this prototype"}/>{active === "Settings" ? <><button className="control-row" onClick={toggleBalance}><span><Eye size={19}/><span><strong>Financial amounts</strong><small>{balanceVisible ? "Currently visible" : "Currently hidden"}</small></span></span><span>{balanceVisible ? "Hide" : "Show"}</span></button><button className="control-row" onClick={() => go("Security")}><span><ShieldCheck size={19}/><span><strong>Security</strong><small>About the demo environment</small></span></span><ChevronRight size={17}/></button><button className="control-row" onClick={() => go("Help center")}><span><CircleHelp size={19}/><span><strong>Help center</strong><small>Learn about this prototype</small></span></span><ChevronRight size={17}/></button></> : <div className="information-block"><span><LockKeyhole size={21}/></span><div><strong>Designed for demonstration</strong><p>No authentication, bank, card issuer, or exchange is connected. Data is stored in this browser only. Do not enter real personal or payment information.</p></div></div>}</section>
          </>}
        </>}
      </main>
    </div>
    <nav className="mobile-nav" aria-label="Mobile navigation">{mobileNav.map(({label, icon: Icon}) => <button key={label} onClick={() => go(label)} aria-current={active === label ? "page" : undefined} className={active === label ? "active" : ""}><Icon size={19}/><span>{label === "Home" ? "Overview" : label}</span></button>)}</nav>
    {notice && <div className="toast" role="status"><Check size={18}/><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss message"><X size={17}/></button></div>}
    <dialog ref={dialogRef} className="transfer-dialog" onClose={() => setTransferOpen(false)}><div className="dialog-heading"><div><div className="eyebrow">SIMULATED WORKFLOW</div><h2>Send demo money</h2><p>No real money will be moved.</p></div><IconButton label="Close transfer" onClick={() => setTransferOpen(false)}><X size={18}/></IconButton></div><form onSubmit={e => {e.preventDefault();sendDemoTransfer();}}><label htmlFor="recipient">Recipient name</label><input id="recipient" autoComplete="off" maxLength={80} value={recipient} onChange={e => setRecipient(e.target.value)} placeholder="e.g. Alex Morgan"/><label htmlFor="amount">Amount (EUR)</label><input id="amount" type="text" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} aria-describedby={formError ? "transfer-error" : undefined}/><div className="dialog-balance"><span>Available demo balance</span><strong>{value(toCents(balance))}</strong></div>{formError && <p id="transfer-error" className="form-error" role="alert">{formError}</p>}<button className="primary-button dialog-submit" type="submit">Confirm demo transfer <ArrowRight size={16}/></button></form></dialog>
  </div>;
}
