"use client";
import { useEffect, useState } from "react";
import { brand, waLink } from "@/config/brand";
import { LogoMark } from "@/components/Logo";
import { StatusBadge } from "@/components/ui";
import { STATUS_FLOW, fmtDate, fmtDateTime, inr, orderTotals, paidFor, statusLabel, uid, update, useDB } from "@/lib/store";

export default function Account() {
  const d = useDB();
  const [cid, setCid] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<"home" | "orders" | "payments" | "alerts" | "me">("home");
  useEffect(() => { try { setCid(localStorage.getItem("me") || ""); } catch {} }, []);
  const login = (id: string) => { setCid(id); try { localStorage.setItem("me", id); } catch {} };
  const me = d.customers.find((c) => c.id === cid);
  if (!me)
    return (
      <div className="phone">
        <div className="phone-top" style={{ paddingBottom: 40 }}><div className="row"><LogoMark /><b style={{ fontFamily: "var(--display)", fontSize: 22 }}>{brand.name}</b></div><h1 style={{ fontSize: 40, marginTop: 30, color: "#fff" }}>Laundry, sorted.</h1></div>
        <div className="phone-body">
          <form className="form" onSubmit={(e) => { e.preventDefault(); const c = d.customers.find((x) => x.phone === phone.replace(/\D/g, "").slice(-10)); if (c) login(c.id); else setErr("No account with that number yet. Book a pickup to create one."); }}>
            <label className="lbl" htmlFor="ph">Mobile number</label>
            <input id="ph" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10 digit mobile" />
            <button className="btn">Continue</button>
            {err && <p className="notice">{err} <a href="/book/">Book a pickup</a></p>}
          </form>
          <p className="small muted">Demo: in the live app you get an OTP. To try it now, sign in as a sample customer:</p>
          <div className="row">{d.customers.slice(0, 3).map((c) => <button key={c.id} className="btn ghost sm" onClick={() => login(c.id)}>{c.name}</button>)}</div>
          <a href="/" className="small">Back to the website</a>
        </div>
      </div>
    );
  const mine = d.orders.filter((o) => o.customerId === me.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const active = mine.filter((o) => !["delivered", "cancelled"].includes(o.status));
  const ids = new Set(mine.map((o) => o.id));
  const pays = d.payments.filter((p) => ids.has(p.orderId)).sort((a, b) => b.at.localeCompare(a.at));
  const due = mine.filter((o) => o.status !== "cancelled").reduce((s, o) => s + Math.max(0, orderTotals(o).total - paidFor(d, o.id)), 0);
  const alerts = d.messages.filter((m) => m.customerId === me.id);
  const payAll = () => update((dd) => mine.forEach((o) => { const b = orderTotals(o).total - paidFor(dd, o.id); if (b > 0 && o.status !== "cancelled") dd.payments.push({ id: uid("p"), orderId: o.id, amount: b, mode: "online", at: new Date().toISOString(), by: "Customer app" }); }));
  return (
    <div className="phone">
      <div className="phone-top">
        <div className="row between"><div className="row"><LogoMark size={36} /><b>Hi {me.name.split(" ")[0]}</b></div><button className="btn sm light" onClick={() => login("")}>Sign out</button></div>
        <div className="row" style={{ marginTop: 16, gap: 24 }}>
          <div><b style={{ fontSize: 24, fontFamily: "var(--display)" }}>{active.length}</b><br /><span className="small">active orders</span></div>
          <div><b style={{ fontSize: 24, fontFamily: "var(--display)" }}>{inr(due)}</b><br /><span className="small">to pay</span></div>
          <div><b style={{ fontSize: 24, fontFamily: "var(--display)" }}>{me.points}</b><br /><span className="small">points</span></div>
        </div>
      </div>
      <div className="phone-body">
        <div className="tabs">{([["home", "Home"], ["orders", "Orders"], ["payments", "Payments"], ["alerts", "Updates"], ["me", "Profile"]] as const).map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}</div>
        {tab === "home" && (<>
          <a className="btn gold" href="/book/">Request a pickup</a>
          {due > 0 && <div className="list-item row between"><span>You owe <b>{inr(due)}</b></span><button className="btn sm" onClick={payAll}>Pay online</button></div>}
          {active.map((o) => { const steps = o.source === "walk_in" ? STATUS_FLOW.slice(2) : STATUS_FLOW; const cur = steps.indexOf(o.status); return (
            <div className="list-item" key={o.id}>
              <div className="row between"><b>{o.id}</b><StatusBadge s={o.status} /></div>
              <div style={{ display: "flex", gap: 3, margin: "12px 0" }}>{steps.map((s, i) => <i key={s} title={statusLabel[s]} style={{ flex: 1, height: 8, borderRadius: 4, background: i <= cur ? "var(--cobalt)" : "var(--line)" }} />)}</div>
              <span className="small muted">{o.items.length ? `${orderTotals(o).pieces} pcs · ${inr(orderTotals(o).total)} · ready by ${fmtDate(o.dueAt)}` : `Pickup ${o.pickupDate}, ${o.pickupSlot}`}</span>
            </div>); })}
          {!active.length && <p className="muted">No active orders. Your clothes are all home.</p>}
        </>)}
        {tab === "orders" && mine.map((o) => (
          <div className="list-item" key={o.id}>
            <div className="row between"><b>{o.id}</b><StatusBadge s={o.status} /></div>
            <p className="small" style={{ margin: "6px 0" }}>{o.items.map((i) => `${i.qty}× ${i.garment} (${i.service})`).join(", ") || o.notes}</p>
            <div className="row between small"><span className="muted">{fmtDate(o.createdAt)}</span><span>{inr(orderTotals(o).total)}</span>{o.items.length > 0 && <a href={`/print/invoice/?id=${o.id}`}>Invoice</a>}</div>
          </div>))}
        {tab === "payments" && (pays.length ? pays.map((p) => <div className="list-item row between" key={p.id}><span>{p.orderId}<br /><span className="small muted">{fmtDateTime(p.at)} · {p.mode.toUpperCase()}</span></span><b>{inr(p.amount)}</b></div>) : <p className="muted">No payments yet.</p>)}
        {tab === "alerts" && (alerts.length ? alerts.map((m) => <div className="list-item" key={m.id}><span className="small muted">{fmtDateTime(m.at)}</span><p style={{ margin: "4px 0 0" }}>{m.text}</p></div>) : <p className="muted">Order updates will show here and on WhatsApp.</p>)}
        {tab === "me" && (
          <div className="list-item">
            <p><b>{me.name}</b><br />{me.phone}<br />{me.address}</p>
            <p>Wallet balance: <b>{inr(me.wallet)}</b><br />Loyalty points: <b>{me.points}</b> (1 point per ₹100 spent)</p>
            <p>Your referral code: <b>{me.name.split(" ")[0].toUpperCase()}{me.id.slice(-3).toUpperCase()}</b>. Friends get ₹100 off their first order.</p>
            <a className="btn ghost sm" href={waLink(`Hi, I'm ${me.name} (${me.phone}). I need help with my account.`)} target="_blank" rel="noopener">Help on WhatsApp</a>
          </div>
        )}
      </div>
    </div>
  );
}
