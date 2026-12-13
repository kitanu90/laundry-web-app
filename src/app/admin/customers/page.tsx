"use client";
import { useState } from "react";
import { fmtDate, inr, orderTotals, paidFor, uid, update, useDB } from "@/lib/store";
import { Stat } from "@/components/ui";

export default function Customers() {
  const d = useDB();
  const [q, setQ] = useState("");
  const [seg, setSeg] = useState("all");
  const [f, setF] = useState({ name: "", phone: "", address: "", type: "b2c", gstin: "" });
  const now = Date.now();
  const rows = d.customers.map((c) => {
    const os = d.orders.filter((o) => o.customerId === c.id && o.status !== "cancelled");
    const spent = os.reduce((s, o) => s + orderTotals(o).total, 0);
    const due = os.reduce((s, o) => s + Math.max(0, orderTotals(o).total - paidFor(d, o.id)), 0);
    const last = os.map((o) => o.createdAt).sort().pop();
    return { c, n: os.length, spent, due, last, inactive: !last || now - new Date(last).getTime() > 30 * 864e5 };
  });
  const filtered = rows
    .filter((r) => seg === "all" || (seg === "inactive" && r.inactive) || (seg === "vip" && r.spent > 2000) || (seg === "due" && r.due > 0) || (seg === "b2b" && r.c.type === "b2b"))
    .filter((r) => !q || r.c.name.toLowerCase().includes(q.toLowerCase()) || r.c.phone.includes(q))
    .sort((a, b) => b.spent - a.spent);
  const add = () => {
    if (!f.name || !/^\d{10}$/.test(f.phone)) return;
    update((dd) => dd.customers.push({ id: uid("c"), name: f.name, phone: f.phone, address: f.address, area: "Malad", pincode: "400064", type: f.type as "b2c" | "b2b", priceListId: f.type === "b2b" ? "pl-b2b" : "pl-std", gstin: f.gstin || undefined, tags: [], createdAt: new Date().toISOString(), wallet: 0, points: 0 }));
    setF({ name: "", phone: "", address: "", type: "b2c", gstin: "" });
  };
  return (
    <>
      <div className="topbar"><h1>Customers</h1></div>
      <div className="stats">
        <Stat hl label="Customers" value={rows.length} />
        <Stat label="Active in last 30 days" value={rows.filter((r) => !r.inactive).length} />
        <Stat label="Need a nudge (30+ days)" value={rows.filter((r) => r.inactive).length} />
        <Stat label="Owe money" value={inr(rows.reduce((s, r) => s + r.due, 0))} />
      </div>
      <div className="row" style={{ marginBottom: 14 }}>
        <input placeholder="Search name or mobile" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 300 }} aria-label="Search" />
        <div className="tabs" style={{ margin: 0 }}>{[["all", "All"], ["vip", "Top spenders"], ["inactive", "Inactive 30d"], ["due", "With dues"], ["b2b", "Business"]].map(([k, l]) => <button key={k} className={seg === k ? "on" : ""} onClick={() => setSeg(k)}>{l}</button>)}</div>
      </div>
      <div className="panel scroll" style={{ marginBottom: 20 }}>
        <table>
          <thead><tr><th>Customer</th><th>Area</th><th>Tags</th><th className="num">Orders</th><th className="num">Spent</th><th className="num">Due</th><th>Last order</th><th className="num">Points</th></tr></thead>
          <tbody>{filtered.map(({ c, n, spent, due, last }) => (
            <tr key={c.id}>
              <td><a href={`/admin/customer/?id=${c.id}`}><b>{c.name}</b></a><br /><span className="small muted">{c.phone}</span></td>
              <td className="small">{c.area}</td>
              <td>{c.type === "b2b" && <span className="badge">B2B</span>} {c.tags.map((t) => <span key={t} className="badge warn" style={{ marginRight: 4 }}>{t}</span>)}</td>
              <td className="num">{n}</td><td className="num">{inr(spent)}</td>
              <td className="num" style={{ color: due ? "var(--coral)" : undefined }}>{due ? inr(due) : "–"}</td>
              <td className="small">{last ? fmtDate(last) : "Never"}</td><td className="num">{c.points}</td>
            </tr>))}</tbody>
        </table>
      </div>
      <div className="panel">
        <h2>Add a customer</h2>
        <div className="grid g3">
          <input placeholder="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-label="Name" />
          <input placeholder="10 digit mobile" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} aria-label="Mobile" />
          <input placeholder="Address" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} aria-label="Address" />
          <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} aria-label="Type"><option value="b2c">Individual</option><option value="b2b">Business</option></select>
          {f.type === "b2b" && <input placeholder="GSTIN" value={f.gstin} onChange={(e) => setF({ ...f, gstin: e.target.value })} aria-label="GSTIN" />}
          <button className="btn" onClick={add}>Save customer</button>
        </div>
      </div>
    </>
  );
}
