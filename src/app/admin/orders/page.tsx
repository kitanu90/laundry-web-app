"use client";
import { useState } from "react";
import { fmtDate, inr, orderTotals, paidFor, statusLabel, STATUS_FLOW, useDB, type OrderStatus } from "@/lib/store";
import { StatusBadge, useStoreFilter } from "@/components/ui";

export default function Orders() {
  const d = useDB();
  const [store] = useStoreFilter();
  const [q, setQ] = useState("");
  const [st, setSt] = useState<"all" | "open" | OrderStatus>("open");
  const cName = (id: string) => d.customers.find((c) => c.id === id);
  const rows = d.orders
    .filter((o) => store === "all" || o.storeId === store)
    .filter((o) => (st === "all" ? true : st === "open" ? !["delivered", "cancelled"].includes(o.status) : o.status === st))
    .filter((o) => { const c = cName(o.customerId); const s = q.toLowerCase(); return !s || o.id.toLowerCase().includes(s) || c?.name.toLowerCase().includes(s) || c?.phone.includes(s) || o.items.some((i) => i.tag.toLowerCase().includes(s)); })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <>
      <div className="topbar"><h1>Orders</h1><a className="btn gold" href="/admin/pos/">New order</a></div>
      <div className="row" style={{ marginBottom: 16 }}>
        <input placeholder="Search order, tag, name or mobile" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 360 }} aria-label="Search orders" />
        <select value={st} onChange={(e) => setSt(e.target.value as typeof st)} style={{ maxWidth: 220 }} aria-label="Status filter">
          <option value="open">Open orders</option><option value="all">All orders</option>
          {[...STATUS_FLOW, "cancelled" as const].map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
        </select>
      </div>
      <div className="panel scroll">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Type</th><th>Created</th><th>Due</th><th>Status</th><th className="num">Total</th><th className="num">Balance</th></tr></thead>
          <tbody>
            {rows.map((o) => { const t = orderTotals(o); const bal = t.total - paidFor(d, o.id); const c = cName(o.customerId); return (
              <tr key={o.id}>
                <td><a href={`/admin/order/?id=${o.id}`}><b>{o.id}</b></a>{o.express && <span className="badge bad" style={{ marginLeft: 6 }}>Express</span>}</td>
                <td>{c?.name}<br /><span className="small muted">{c?.phone}</span></td>
                <td className="small">{o.source.replace("_", "-")}</td>
                <td className="small">{fmtDate(o.createdAt)}</td>
                <td className="small">{fmtDate(o.dueAt)}</td>
                <td><StatusBadge s={o.status} /></td>
                <td className="num">{inr(t.total)}</td>
                <td className="num" style={{ color: bal > 0 ? "var(--coral)" : undefined }}>{bal > 0 ? inr(bal) : "Paid"}</td>
              </tr>); })}
          </tbody>
        </table>
        {!rows.length && <p className="muted">No orders match.</p>}
      </div>
    </>
  );
}
