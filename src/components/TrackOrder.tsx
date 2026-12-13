"use client";
import { useEffect, useState } from "react";
import { STATUS_FLOW, fmtDateTime, inr, orderTotals, paidFor, statusLabel, useDB } from "@/lib/store";

export function TrackOrder() {
  const d = useDB();
  const [q, setQ] = useState("");
  const [id, setId] = useState("");
  useEffect(() => {
    const p = new URLSearchParams(location.search).get("id");
    if (p) { setQ(p); setId(p.toUpperCase()); }
  }, []);
  const o = d.orders.find((x) => x.id === id || (id && d.customers.find((c) => c.phone === id)?.id === x.customerId));
  const t = o && orderTotals(o);
  const steps = o?.source === "walk_in" ? STATUS_FLOW.slice(2) : STATUS_FLOW;
  const cur = o ? steps.indexOf(o.status) : -1;
  return (
    <div className="grid g2" style={{ gap: 32, alignItems: "start" }}>
      <form className="card form" onSubmit={(e) => { e.preventDefault(); setId(q.trim().toUpperCase()); }} style={{ border: "2px solid var(--ink)" }}>
        <div className="field"><label htmlFor="o">Order number or mobile number</label><input id="o" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. FF-1012" /></div>
        <button className="btn" type="submit">Track</button>
        <p className="small muted" style={{ margin: 0 }}>Try FF-1012 or FF-1020 from the demo data.</p>
      </form>
      <div aria-live="polite">
        {id && !o && <p className="notice">We couldn't find that order. Check the number on your receipt or WhatsApp message.</p>}
        {o && t && (
          <div className="card">
            <div className="row between"><h3 style={{ margin: 0 }}>{o.id}</h3><span className={`badge ${o.status === "ready" ? "ready" : o.status === "delivered" ? "done" : ""}`}>{statusLabel[o.status]}</span></div>
            <p className="small muted">{t.pieces ? `${t.pieces} pieces · ${inr(t.total)} · ${inr(Math.max(0, t.total - paidFor(d, o.id)))} due` : `Pickup ${o.pickupDate}, ${o.pickupSlot}`}</p>
            <ol className="timeline">
              {steps.map((s, i) => {
                const h = o.history.find((x) => x.status === s);
                return (
                  <li key={s} className={i < cur ? "done" : i === cur ? "now" : ""}>
                    <span className="dot" />
                    <span>{statusLabel[s]}{h && <span className="small muted"> · {fmtDateTime(h.at)}</span>}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
