"use client";
import { fmtDate, fmtDateTime, inr, orderTotals, paidFor, update, useDB } from "@/lib/store";
import { Stat, StatusBadge, copy, toCSV, useQuery } from "@/components/ui";

export default function CustomerPage() {
  const d = useDB();
  const id = useQuery("id");
  const c = d.customers.find((x) => x.id === id);
  if (!id) return null;
  if (!c) return <p>Customer not found.</p>;
  const os = d.orders.filter((o) => o.customerId === c.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const ids = new Set(os.map((o) => o.id));
  const pays = d.payments.filter((p) => ids.has(p.orderId));
  // statement: debits (orders) and credits (payments) in date order
  const lines = [
    ...os.filter((o) => o.status !== "cancelled").map((o) => ({ at: o.createdAt, what: `Order ${o.id}`, debit: orderTotals(o).total, credit: 0 })),
    ...pays.map((p) => ({ at: p.at, what: `Payment ${p.mode.toUpperCase()} for ${p.orderId}`, debit: 0, credit: p.amount })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  let bal = 0;
  const stmt = lines.map((l) => ({ ...l, bal: (bal += l.debit - l.credit) }));
  const pl = d.priceLists.find((p) => p.id === c.priceListId);
  return (
    <>
      <div className="topbar"><div><h1>{c.name}</h1><span className="muted small">{c.phone} · {c.email} · {c.address}</span></div>
        <div className="row"><a className="btn sm" href={`https://wa.me/91${c.phone}`} target="_blank" rel="noopener">WhatsApp</a><a className="btn gold sm" href="/admin/pos/">New order</a></div></div>
      <div className="stats">
        <Stat hl label="Lifetime spend" value={inr(lines.reduce((s, l) => s + l.debit, 0))} />
        <Stat label="Orders" value={os.length} />
        <Stat label="Balance due" value={inr(bal)} />
        <Stat label="Loyalty points" value={c.points} />
        <Stat label="Wallet" value={inr(c.wallet)} />
      </div>
      <div className="cols">
        <div className="panel scroll">
          <div className="row between"><h2>Customer statement</h2><button className="btn ghost sm" onClick={() => copy(toCSV([["Date", "Detail", "Debit", "Credit", "Balance"], ...stmt.map((s) => [fmtDate(s.at), s.what, s.debit, s.credit, s.bal])]))}>Copy as CSV</button></div>
          <table>
            <thead><tr><th>Date</th><th>Detail</th><th className="num">Billed</th><th className="num">Paid</th><th className="num">Balance</th></tr></thead>
            <tbody>{stmt.map((s, i) => <tr key={i}><td className="small">{fmtDate(s.at)}</td><td>{s.what}</td><td className="num">{s.debit ? inr(s.debit) : ""}</td><td className="num">{s.credit ? inr(s.credit) : ""}</td><td className="num">{inr(s.bal)}</td></tr>)}</tbody>
          </table>
        </div>
        <div style={{ display: "grid", gap: 20 }}>
          <div className="panel">
            <h2>Profile</h2>
            <div className="field"><label htmlFor="pl">Price list</label>
              <select id="pl" value={c.priceListId} onChange={(e) => update((dd) => { dd.customers.find((x) => x.id === c.id)!.priceListId = e.target.value; })}>{d.priceLists.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
            <p className="small muted">Currently billed on {pl?.name}. {c.gstin && `GSTIN ${c.gstin}.`}</p>
            <div className="field"><label htmlFor="tg">Tags (comma separated)</label>
              <input id="tg" defaultValue={c.tags.join(", ")} onBlur={(e) => update((dd) => { dd.customers.find((x) => x.id === c.id)!.tags = e.target.value.split(",").map((s) => s.trim()).filter(Boolean); })} /></div>
          </div>
          <div className="panel">
            <h2>Orders</h2>
            {[...os].reverse().map((o) => <div key={o.id} className="row between" style={{ padding: "6px 0", borderBottom: "1px solid var(--line)" }}><a href={`/admin/order/?id=${o.id}`}>{o.id}</a><span className="small muted">{fmtDateTime(o.createdAt)}</span><StatusBadge s={o.status} /><span>{inr(orderTotals(o).total - paidFor(d, o.id))} due</span></div>)}
          </div>
        </div>
      </div>
    </>
  );
}
