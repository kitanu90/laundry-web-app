"use client";
import { useState } from "react";
import {
  STATUS_FLOW, fmtDateTime, inr, notify, orderTotals, paidFor, setStatus, statusLabel, uid, update, useDB, type PayMode,
} from "@/lib/store";
import { StatusBadge, useQuery } from "@/components/ui";

export default function OrderPage() {
  const d = useDB();
  const id = useQuery("id");
  const isNew = useQuery("new");
  const [amt, setAmt] = useState(0);
  const [mode, setMode] = useState<PayMode>("upi");
  const o = d.orders.find((x) => x.id === id);
  if (!id) return null;
  if (!o) return <p>Order not found. <a href="/admin/orders/">Back to orders</a></p>;
  const c = d.customers.find((x) => x.id === o.customerId)!;
  const t = orderTotals(o);
  const paid = paidFor(d, o.id);
  const bal = t.total - paid;
  const idx = STATUS_FLOW.indexOf(o.status);
  const next = idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null;
  const riders = d.riders.filter((r) => r.active);
  const pays = d.payments.filter((p) => p.orderId === o.id);
  const msgs = d.messages.filter((m) => m.orderId === o.id);
  const wa = (k: string) => window.open(notify(k, o), "_blank");

  return (
    <>
      {isNew && <p className="notice" style={{ marginBottom: 16 }}>Order created. Print the garment tags and invoice below.</p>}
      <div className="topbar">
        <div><h1>{o.id}</h1><span className="muted small">Created {fmtDateTime(o.createdAt)} · due {fmtDateTime(o.dueAt)} · {d.stores.find((s) => s.id === o.storeId)?.name}</span></div>
        <div className="row">
          <a className="btn ghost sm" href={`/print/tags/?id=${o.id}`} target="_blank">Print tags</a>
          <a className="btn ghost sm" href={`/print/invoice/?id=${o.id}`} target="_blank">Invoice</a>
          <a className="btn ghost sm" href={`/print/invoice/?id=${o.id}&proforma=1`} target="_blank">Estimate</a>
        </div>
      </div>
      <div className="cols">
        <div style={{ display: "grid", gap: 20 }}>
          <div className="panel">
            <div className="row between"><h2 style={{ margin: 0 }}>Status</h2><StatusBadge s={o.status} /></div>
            <div className="row" style={{ marginTop: 14 }}>
              {next && o.status !== "cancelled" && <button className="btn gold" onClick={() => setStatus(o.id, next)}>Mark as {statusLabel[next].toLowerCase()}</button>}
              <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value as typeof o.status)} style={{ maxWidth: 220 }} aria-label="Set status">
                {[...STATUS_FLOW, "cancelled" as const].map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
              </select>
            </div>
            <ol className="timeline" style={{ marginTop: 16 }}>
              {o.history.map((h, i) => <li key={i} className="done"><span className="dot" /><span>{statusLabel[h.status]} <span className="small muted">· {fmtDateTime(h.at)}</span></span></li>)}
            </ol>
          </div>
          <div className="panel scroll">
            <h2>Garments ({t.pieces} pieces)</h2>
            {!o.items.length && <p className="muted">No garments yet. They are counted at pickup. <a href={`/admin/pos/`}>Bill them in the POS</a>.</p>}
            <table>
              <thead><tr><th>Tag</th><th>Garment</th><th>Service</th><th className="num">Qty</th><th className="num">Rate</th><th className="num">Amount</th></tr></thead>
              <tbody>{o.items.map((i) => <tr key={i.id}><td><code>{i.tag}</code></td><td>{i.garment}{i.note && <><br /><span className="small" style={{ color: "var(--coral)" }}>{i.note}</span></>}</td><td>{i.service}</td><td className="num">{i.qty}</td><td className="num">{inr(i.rate)}</td><td className="num">{inr(i.qty * i.rate)}</td></tr>)}</tbody>
            </table>
            {o.notes && <p className="small" style={{ marginTop: 12 }}><b>Notes:</b> {o.notes}</p>}
          </div>
          <div className="panel">
            <h2>WhatsApp the customer</h2>
            <div className="row">
              {[["order_received", "Order received"], ["invoice", "Send invoice"], ["ready", "Ready"], ["pickup_confirmed", "Pickup confirmed"], ["out_for_delivery", "Out for delivery"], ["delivered", "Delivered"]].map(([k, l]) => <button key={k} className="btn ghost sm" onClick={() => wa(k)}>{l}</button>)}
            </div>
            {msgs.length > 0 && <ul className="small muted" style={{ marginTop: 12, paddingLeft: 18 }}>{msgs.map((m) => <li key={m.id}>{fmtDateTime(m.at)}: {m.text}</li>)}</ul>}
          </div>
        </div>
        <div style={{ display: "grid", gap: 20 }}>
          <div className="panel">
            <h2>{c.name}</h2>
            <p className="small">{c.phone}<br />{o.address || c.address}</p>
            <a href={`/admin/customer/?id=${c.id}`}>Customer history and statement</a>
          </div>
          <div className="panel">
            <h2>Payment</h2>
            <table style={{ fontSize: 14 }}><tbody>
              <tr><td>Taxable value</td><td className="num">{inr(t.taxable)}</td></tr>
              <tr><td>GST 18%</td><td className="num">{inr(t.gst)}</td></tr>
              <tr><td><b>Total</b></td><td className="num"><b>{inr(t.total)}</b></td></tr>
              {pays.map((p) => <tr key={p.id}><td className="muted">{p.mode.toUpperCase()} · {fmtDateTime(p.at)} · {p.by}</td><td className="num">−{inr(p.amount)}</td></tr>)}
              <tr><td><b>Balance</b></td><td className="num"><b style={{ color: bal > 0 ? "var(--coral)" : "#08734f" }}>{bal > 0 ? inr(bal) : "Paid in full"}</b></td></tr>
            </tbody></table>
            {bal > 0 && (
              <div className="row" style={{ marginTop: 12 }}>
                <input type="number" value={amt || ""} placeholder={String(bal)} onChange={(e) => setAmt(+e.target.value)} style={{ flex: 1, minHeight: 42 }} aria-label="Amount" />
                <select value={mode} onChange={(e) => setMode(e.target.value as PayMode)} style={{ width: 100, minHeight: 42 }} aria-label="Mode">{["upi", "cash", "card", "online", "wallet"].map((m) => <option key={m} value={m}>{m.toUpperCase()}</option>)}</select>
                <button className="btn sm" onClick={() => { update((dd) => dd.payments.push({ id: uid("p"), orderId: o.id, amount: amt || bal, mode, at: new Date().toISOString(), by: "Counter" })); setAmt(0); }}>Collect</button>
              </div>
            )}
          </div>
          <div className="panel">
            <h2>Riders</h2>
            <div className="field"><label htmlFor="pr">Pickup rider</label>
              <select id="pr" value={o.riderId || ""} onChange={(e) => update((dd) => { const x = dd.orders.find((y) => y.id === o.id)!; x.riderId = e.target.value || undefined; x.riderAccepted = undefined; })}>
                <option value="">Not assigned</option>{riders.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select></div>
            <div className="field" style={{ marginTop: 10 }}><label htmlFor="dr">Delivery rider</label>
              <select id="dr" value={o.deliveryRiderId || ""} onChange={(e) => update((dd) => { dd.orders.find((y) => y.id === o.id)!.deliveryRiderId = e.target.value || undefined; })}>
                <option value="">Not assigned</option>{riders.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select></div>
            {o.riderId && <p className="small muted" style={{ marginTop: 8 }}>{o.riderAccepted === true ? "Rider accepted" : o.riderAccepted === false ? "Rider rejected, please reassign" : "Waiting for rider to accept"}</p>}
          </div>
        </div>
      </div>
    </>
  );
}
