"use client";
import { useEffect, useState } from "react";
import { brand } from "@/config/brand";
import { LogoMark } from "@/components/Logo";
import { fmtDateTime, inr, orderTotals, paidFor, setStatus, uid, update, useDB, type PayMode } from "@/lib/store";

export default function Rider() {
  const d = useDB();
  const [rid, setRid] = useState("");
  const [tab, setTab] = useState<"pickups" | "deliveries" | "expenses">("pickups");
  const [exp, setExp] = useState({ category: "Fuel", amount: 0 });
  const [pc, setPc] = useState<Record<string, string>>({});
  const [mode, setMode] = useState<PayMode>("cash");
  useEffect(() => { try { setRid(localStorage.getItem("rider") || ""); } catch {} }, []);
  const choose = (id: string) => { setRid(id); try { localStorage.setItem("rider", id); } catch {} };
  const me = d.riders.find((r) => r.id === rid);
  if (!me)
    return (
      <div className="phone"><div className="phone-top"><div className="row"><LogoMark /><b style={{ fontFamily: "var(--display)", fontSize: 20 }}>{brand.name} Rider</b></div></div>
        <div className="phone-body"><h2 style={{ fontSize: 26 }}>Who's riding today?</h2>
          {d.riders.filter((r) => r.active).map((r) => <button key={r.id} className="btn ghost" onClick={() => choose(r.id)}>{r.name}</button>)}
          <p className="small muted">Demo sign-in. In the live app riders log in with their mobile number and an OTP.</p></div></div>
    );
  const pickups = d.orders.filter((o) => o.status === "pickup_requested" && o.riderId === me.id && o.riderAccepted !== false);
  const deliveries = d.orders.filter((o) => (o.status === "out_for_delivery" || o.status === "ready") && o.deliveryRiderId === me.id);
  const today = new Date().toDateString();
  const myCash = d.payments.filter((p) => p.by === me.name && new Date(p.at).toDateString() === today).reduce((s, p) => s + p.amount, 0);
  const cust = (id: string) => d.customers.find((c) => c.id === id)!;
  const maps = (addr: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`;
  return (
    <div className="phone">
      <div className="phone-top">
        <div className="row between"><div className="row"><LogoMark size={36} /><b>Hi {me.name}</b></div><button className="btn sm light" onClick={() => choose("")}>Switch</button></div>
        <div className="row" style={{ marginTop: 14, gap: 24 }}><div><b style={{ fontSize: 26, fontFamily: "var(--display)" }}>{pickups.length}</b><br /><span className="small">pickups</span></div><div><b style={{ fontSize: 26, fontFamily: "var(--display)" }}>{deliveries.length}</b><br /><span className="small">deliveries</span></div><div><b style={{ fontSize: 26, fontFamily: "var(--display)" }}>{inr(myCash)}</b><br /><span className="small">collected today</span></div></div>
      </div>
      <div className="phone-body">
        <div className="tabs">{(["pickups", "deliveries", "expenses"] as const).map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)} style={{ textTransform: "capitalize" }}>{t}</button>)}</div>
        {tab === "pickups" && (pickups.length ? pickups.map((o) => { const c = cust(o.customerId); return (
          <div className="list-item" key={o.id}>
            <div className="row between"><b>{o.id}</b><span className="small">{o.pickupDate} · {o.pickupSlot}</span></div>
            <p style={{ margin: "6px 0" }}>{c.name} · <a href={`tel:+91${c.phone}`}>{c.phone}</a><br /><span className="small muted">{o.address}</span></p>
            {o.notes && <p className="small">{o.notes}</p>}
            {o.riderAccepted === undefined ? (
              <div className="row"><button className="btn sm" onClick={() => update((dd) => { dd.orders.find((x) => x.id === o.id)!.riderAccepted = true; })}>Accept</button><button className="btn ghost sm" onClick={() => update((dd) => { dd.orders.find((x) => x.id === o.id)!.riderAccepted = false; })}>Reject</button></div>
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                <a className="btn ghost sm" href={maps(o.address || c.address)} target="_blank" rel="noopener">Navigate</a>
                <input placeholder="Pieces collected, e.g. 12" inputMode="numeric" value={pc[o.id] || ""} onChange={(e) => setPc({ ...pc, [o.id]: e.target.value })} aria-label="Pieces collected" />
                <button className="btn gold sm" onClick={() => { update((dd) => { const x = dd.orders.find((y) => y.id === o.id)!; x.notes = [x.notes, pc[o.id] && `Rider counted ${pc[o.id]} pieces`].filter(Boolean).join(". "); }); setStatus(o.id, "picked_up"); }}>Picked up</button>
              </div>
            )}
          </div>); }) : <p className="muted">No pickups assigned. Nice!</p>)}
        {tab === "deliveries" && (deliveries.length ? deliveries.map((o) => { const c = cust(o.customerId); const bal = orderTotals(o).total - paidFor(d, o.id); return (
          <div className="list-item" key={o.id}>
            <div className="row between"><b>{o.id}</b><span className="badge">{o.items.reduce((s, i) => s + i.qty, 0)} pcs</span></div>
            <p style={{ margin: "6px 0" }}>{c.name} · <a href={`tel:+91${c.phone}`}>{c.phone}</a><br /><span className="small muted">{o.address || c.address}</span></p>
            <p><b>{bal > 0 ? `Collect ${inr(bal)}` : "Already paid"}</b></p>
            {o.status === "ready" && <button className="btn sm" onClick={() => setStatus(o.id, "out_for_delivery")}>Start delivery</button>}
            {o.status === "out_for_delivery" && (
              <div style={{ display: "grid", gap: 8 }}>
                <a className="btn ghost sm" href={maps(o.address || c.address)} target="_blank" rel="noopener">Navigate</a>
                {bal > 0 && <div className="row"><select value={mode} onChange={(e) => setMode(e.target.value as PayMode)} style={{ flex: 1 }} aria-label="Payment mode"><option value="cash">Cash</option><option value="upi">UPI</option><option value="card">Card</option></select>
                  <button className="btn sm" onClick={() => update((dd) => dd.payments.push({ id: uid("p"), orderId: o.id, amount: bal, mode, at: new Date().toISOString(), by: me.name }))}>Collected {inr(bal)}</button></div>}
                <button className="btn gold sm" onClick={() => setStatus(o.id, "delivered")}>Delivered</button>
              </div>
            )}
          </div>); }) : <p className="muted">No deliveries assigned.</p>)}
        {tab === "expenses" && (
          <div className="list-item">
            <h3>Add an expense</h3>
            <div className="form">
              <select value={exp.category} onChange={(e) => setExp({ ...exp, category: e.target.value })} aria-label="Category">{["Fuel", "Parking", "Toll", "Vehicle repair", "Other"].map((c) => <option key={c}>{c}</option>)}</select>
              <input type="number" placeholder="Amount" value={exp.amount || ""} onChange={(e) => setExp({ ...exp, amount: +e.target.value })} aria-label="Amount" />
              <button className="btn" onClick={() => { if (!exp.amount) return; update((dd) => dd.expenses.push({ id: uid("e"), storeId: me.storeId, category: exp.category, amount: exp.amount, note: `Rider ${me.name}`, at: new Date().toISOString(), by: me.name })); setExp({ ...exp, amount: 0 }); }}>Save</button>
            </div>
            <ul className="small" style={{ paddingLeft: 18, marginTop: 12 }}>{d.expenses.filter((e) => e.by === me.name).slice(-5).reverse().map((e) => <li key={e.id}>{fmtDateTime(e.at)} · {e.category} · {inr(e.amount)}</li>)}</ul>
          </div>
        )}
      </div>
    </div>
  );
}
