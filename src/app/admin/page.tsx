"use client";
import { fmtDate, inr, orderTotals, paidFor, statusLabel, STATUS_FLOW, useDB } from "@/lib/store";
import { Stat, StatusBadge, useStoreFilter } from "@/components/ui";

export default function Dashboard() {
  const d = useDB();
  const [store] = useStoreFilter();
  const orders = d.orders.filter((o) => store === "all" || o.storeId === store);
  const ids = new Set(orders.map((o) => o.id));
  const pays = d.payments.filter((p) => ids.has(p.orderId));
  const exps = d.expenses.filter((e) => store === "all" || e.storeId === store);
  const now = new Date();
  const sameMonth = (s: string, m = now.getMonth(), y = now.getFullYear()) => { const t = new Date(s); return t.getMonth() === m && t.getFullYear() === y; };
  const sameDay = (s: string) => new Date(s).toDateString() === now.toDateString();
  const live = orders.filter((o) => o.status !== "cancelled");
  const salesM = live.filter((o) => sameMonth(o.createdAt)).reduce((s, o) => s + orderTotals(o).total, 0);
  const collM = pays.filter((p) => sameMonth(p.at)).reduce((s, p) => s + p.amount, 0);
  const expM = exps.filter((e) => sameMonth(e.at)).reduce((s, e) => s + e.amount, 0);
  const due = live.reduce((s, o) => s + Math.max(0, orderTotals(o).total - paidFor(d, o.id)), 0);
  const todayOrders = live.filter((o) => sameDay(o.createdAt)).length;

  // last 14 days sales
  const days = Array.from({ length: 14 }, (_, i) => { const t = new Date(now); t.setDate(t.getDate() - 13 + i); return t; });
  const daySales = days.map((t) => live.filter((o) => new Date(o.createdAt).toDateString() === t.toDateString()).reduce((s, o) => s + orderTotals(o).total, 0));
  const max = Math.max(1, ...daySales);

  // 6 months
  const months = Array.from({ length: 6 }, (_, i) => { const t = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1); return t; });
  const mRows = months.map((t) => ({
    label: t.toLocaleDateString("en-IN", { month: "short" }),
    sales: live.filter((o) => sameMonth(o.createdAt, t.getMonth(), t.getFullYear())).reduce((s, o) => s + orderTotals(o).total, 0),
    exp: exps.filter((e) => sameMonth(e.at, t.getMonth(), t.getFullYear())).reduce((s, e) => s + e.amount, 0),
  }));
  const mMax = Math.max(1, ...mRows.map((r) => Math.max(r.sales, r.exp)));

  const counts = STATUS_FLOW.map((s) => [s, live.filter((o) => o.status === s).length] as const).filter(([, n]) => n);
  const recent = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
  const cName = (id: string) => d.customers.find((c) => c.id === id)?.name || "";

  return (
    <>
      <div className="topbar"><h1>Good {now.getHours() < 12 ? "morning" : now.getHours() < 17 ? "afternoon" : "evening"}</h1><a className="btn gold" href="/admin/pos/">New order</a></div>
      <div className="stats">
        <Stat hl label="Sales this month" value={inr(salesM)} />
        <Stat label="Collected this month" value={inr(collM)} />
        <Stat label="Expenses this month" value={inr(expM)} />
        <Stat label="Profit this month" value={inr(collM - expM)} sub="collected minus expenses" />
        <Stat label="Dues to collect" value={inr(due)} />
        <Stat label="Orders today" value={todayOrders} />
      </div>
      <div className="cols">
        <div style={{ display: "grid", gap: 20 }}>
          <div className="panel">
            <h2>Sales, last 14 days</h2>
            <div className="vbars">
              {daySales.map((v, i) => (
                <div key={i} title={`${days[i].toDateString()}: ${inr(v)}`}>
                  <i style={{ height: `${(v / max) * 100}%` }} />
                  <span>{days[i].getDate()}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="panel">
            <h2>Sales and expenses by month</h2>
            <div className="bars">
              {mRows.map((r) => (
                <div key={r.label} style={{ display: "grid", gap: 4 }}>
                  <div className="bar"><span>{r.label} sales</span><i style={{ width: `${(r.sales / mMax) * 100}%` }} /><span className="num">{inr(r.sales)}</span></div>
                  <div className="bar"><span className="muted">expenses</span><i style={{ width: `${(r.exp / mMax) * 100}%`, background: "var(--coral)" }} /><span className="num muted">{inr(r.exp)}</span></div>
                </div>
              ))}
            </div>
          </div>
          <div className="panel scroll">
            <div className="row between"><h2>Latest orders</h2><a href="/admin/orders/">All orders</a></div>
            <table>
              <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th className="num">Total</th></tr></thead>
              <tbody>{recent.map((o) => (
                <tr key={o.id}><td><a href={`/admin/order/?id=${o.id}`}>{o.id}</a></td><td>{cName(o.customerId)}</td><td>{fmtDate(o.createdAt)}</td><td><StatusBadge s={o.status} /></td><td className="num">{inr(orderTotals(o).total)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
        <div style={{ display: "grid", gap: 20 }}>
          <div className="panel">
            <h2>Orders by stage</h2>
            <div className="bars">
              {counts.map(([s, n]) => (
                <div className="bar" key={s} style={{ gridTemplateColumns: "130px minmax(0,1fr) 30px" }}><span>{statusLabel[s]}</span><i style={{ width: `${(n / Math.max(...counts.map((c) => c[1]))) * 100}%`, background: s === "ready" ? "var(--mint)" : s === "pickup_requested" ? "var(--marigold)" : "var(--cobalt)" }} /><span className="num">{n}</span></div>
              ))}
            </div>
          </div>
          <div className="panel">
            <h2>Waiting on you</h2>
            <ul style={{ paddingLeft: 18, margin: 0, display: "grid", gap: 8 }}>
              <li><a href="/admin/pickups/">{live.filter((o) => o.status === "pickup_requested" && !o.riderId).length} pickups need a rider</a></li>
              <li><a href="/admin/workshop/">{live.filter((o) => ["received", "washing", "drying", "ironing", "quality_check"].includes(o.status)).length} orders in the workshop</a></li>
              <li><a href="/admin/pickups/">{live.filter((o) => o.status === "ready").length} orders ready to deliver</a></li>
              <li><a href="/admin/reports/">{live.filter((o) => orderTotals(o).total - paidFor(d, o.id) > 0 && o.status === "delivered").length} delivered orders with dues</a></li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
