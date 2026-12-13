"use client";
import { useState } from "react";
import { fmtDate, inr, orderTotals, paidFor, useDB } from "@/lib/store";
import { Stat, copy, toCSV, useStoreFilter } from "@/components/ui";

export default function Reports() {
  const d = useDB();
  const [store] = useStoreFilter();
  const today = new Date();
  const ymd = (t: Date) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  const [from, setFrom] = useState(ymd(new Date(today.getFullYear(), today.getMonth() - 1, 1)));
  const [to, setTo] = useState(ymd(today));
  const [tab, setTab] = useState<"invoices" | "payments" | "dues" | "services" | "stores" | "gst">("invoices");
  const inRange = (s: string) => { const x = s.slice(0, 10); return x >= from && x <= to; };
  const orders = d.orders.filter((o) => o.status !== "cancelled" && (store === "all" || o.storeId === store) && inRange(o.createdAt) && o.items.length);
  const ids = new Set(d.orders.filter((o) => store === "all" || o.storeId === store).map((o) => o.id));
  const pays = d.payments.filter((p) => ids.has(p.orderId) && inRange(p.at));
  const exps = d.expenses.filter((e) => (store === "all" || e.storeId === store) && inRange(e.at));
  const cName = (id: string) => d.customers.find((c) => c.id === id)?.name || "";
  const sales = orders.reduce((s, o) => s + orderTotals(o).total, 0);
  const gst = orders.reduce((s, o) => s + orderTotals(o).gst, 0);
  const coll = pays.reduce((s, p) => s + p.amount, 0);
  const ex = exps.reduce((s, e) => s + e.amount, 0);
  const modes = ["upi", "cash", "card", "online", "wallet"].map((m) => [m, pays.filter((p) => p.mode === m).reduce((s, p) => s + p.amount, 0)] as const);
  const svc: Record<string, number> = {};
  orders.forEach((o) => o.items.forEach((i) => (svc[i.service] = (svc[i.service] || 0) + i.qty * i.rate)));
  const svcMax = Math.max(1, ...Object.values(svc));
  const dues = d.orders.filter((o) => o.status !== "cancelled" && ids.has(o.id)).map((o) => ({ o, bal: orderTotals(o).total - paidFor(d, o.id) })).filter((x) => x.bal > 0);

  const tables: Record<typeof tab, (string | number)[][]> = {
    invoices: [["Invoice", "Date", "Customer", "Taxable", "CGST", "SGST", "Total", "Paid"], ...orders.map((o) => { const t = orderTotals(o); return [o.id, fmtDate(o.createdAt), cName(o.customerId), t.taxable, t.cgst, t.sgst, t.total, paidFor(d, o.id)]; })],
    payments: [["Date", "Order", "Customer", "Mode", "Amount", "Taken by"], ...pays.map((p) => [fmtDate(p.at), p.orderId, cName(d.orders.find((o) => o.id === p.orderId)?.customerId || ""), p.mode.toUpperCase(), p.amount, p.by])],
    dues: [["Order", "Customer", "Phone", "Status", "Balance"], ...dues.map(({ o, bal }) => [o.id, cName(o.customerId), d.customers.find((c) => c.id === o.customerId)?.phone || "", o.status, bal])],
    services: [["Service", "Sales"], ...Object.entries(svc).sort((a, b) => b[1] - a[1])],
    stores: [["Store", "Orders", "Sales", "Collected", "Expenses", "Net"], ...d.stores.map((s) => { const so = d.orders.filter((o) => o.storeId === s.id && o.status !== "cancelled" && inRange(o.createdAt)); const sid = new Set(d.orders.filter((o) => o.storeId === s.id).map((o) => o.id)); const c = d.payments.filter((p) => sid.has(p.orderId) && inRange(p.at)).reduce((a, p) => a + p.amount, 0); const e = d.expenses.filter((x) => x.storeId === s.id && inRange(x.at)).reduce((a, x) => a + x.amount, 0); return [s.name, so.length, so.reduce((a, o) => a + orderTotals(o).total, 0), c, e, c - e]; })],
    gst: [["Invoice", "Date", "Customer GSTIN", "SAC", "Taxable", "CGST 9%", "SGST 9%"], ...orders.map((o) => { const t = orderTotals(o); return [o.id, fmtDate(o.createdAt), d.customers.find((c) => c.id === o.customerId)?.gstin || "B2C", "9997", t.taxable, t.cgst, t.sgst]; })],
  };
  const rows = tables[tab];
  const isMoney = (h: string) => /Taxable|CGST|SGST|Total|Paid|Amount|Balance|Sales|Collected|Expenses|Net/.test(h);
  return (
    <>
      <div className="topbar"><h1>Reports</h1>
        <div className="row"><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From" style={{ width: 170 }} /><span>to</span><input type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To" style={{ width: 170 }} /></div></div>
      <div className="stats">
        <Stat hl label="Sales (incl. GST)" value={inr(sales)} sub={`${orders.length} invoices`} />
        <Stat label="GST collected" value={inr(gst)} />
        <Stat label="Payments received" value={inr(coll)} />
        <Stat label="Expenses" value={inr(ex)} />
        <Stat label="Net cash" value={inr(coll - ex)} />
      </div>
      <div className="grid g2" style={{ marginBottom: 20 }}>
        <div className="panel"><h2>Payments by mode</h2><div className="bars">{modes.map(([m, v]) => <div className="bar" key={m}><span>{m.toUpperCase()}</span><i style={{ width: `${(v / Math.max(1, coll)) * 100}%` }} /><span className="num">{inr(v)}</span></div>)}</div></div>
        <div className="panel"><h2>Sales by service</h2><div className="bars">{Object.entries(svc).sort((a, b) => b[1] - a[1]).map(([k, v]) => <div className="bar" key={k} style={{ gridTemplateColumns: "130px minmax(0,1fr) 80px" }}><span>{k}</span><i style={{ width: `${(v / svcMax) * 100}%`, background: "var(--marigold)" }} /><span className="num">{inr(v)}</span></div>)}</div></div>
      </div>
      <div className="panel scroll">
        <div className="row between">
          <div className="tabs" style={{ margin: 0 }}>{([["invoices", "Invoice history"], ["payments", "Payment history"], ["dues", "Outstanding dues"], ["gst", "GST summary"], ["services", "Service mix"], ["stores", "Store comparison"]] as const).map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}</div>
          <button className="btn ghost sm" onClick={() => copy(toCSV(rows))}>Copy as CSV</button>
        </div>
        <table style={{ marginTop: 12 }}>
          <thead><tr>{rows[0].map((h) => <th key={h} className={isMoney(String(h)) ? "num" : ""}>{h}</th>)}</tr></thead>
          <tbody>{rows.slice(1).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={isMoney(String(rows[0][j])) ? "num" : ""}>{isMoney(String(rows[0][j])) && typeof c === "number" ? inr(c) : c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </>
  );
}
