"use client";
import { useMemo, useState } from "react";
import { garments } from "@/lib/catalog";
import {
  availableServices, garmentName, getDB, inr, nextOrderId, notify, orderTotals, rateFor, serviceName, uid, update, useDB,
  type Order, type OrderItem, type PayMode,
} from "@/lib/store";
import { useStoreFilter } from "@/components/ui";

export default function POS() {
  const d = useDB();
  const [store] = useStoreFilter();
  const [q, setQ] = useState("");
  const [custId, setCustId] = useState("");
  const [newC, setNewC] = useState({ name: "", phone: "", address: "" });
  const [items, setItems] = useState<OrderItem[]>([]);
  const [group, setGroup] = useState("All");
  const [express, setExpress] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [source, setSource] = useState<Order["source"]>("walk_in");
  const [pay, setPay] = useState({ amount: 0, mode: "upi" as PayMode });
  const [days, setDays] = useState(2);
  const [notes, setNotes] = useState("");
  const [sendWa, setSendWa] = useState(true);

  const cust = d.customers.find((c) => c.id === custId);
  const matches = q.length > 1 ? d.customers.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.phone.includes(q)).slice(0, 6) : [];
  const groups = ["All", ...Array.from(new Set(garments.map((g) => g.group)))];
  const pl = cust?.priceListId || "pl-std";
  const draft: Order = { id: "", customerId: custId, storeId: "", source, items, discount, express, status: "received", createdAt: "", dueAt: "", history: [] };
  const t = useMemo(() => orderTotals(draft), [items, discount, express]); // eslint-disable-line

  const add = (gid: string) => {
    const svc = availableServices(gid)[0];
    setItems((xs) => {
      const ex = xs.find((x) => x.garmentId === gid && x.serviceSlug === svc);
      if (ex) return xs.map((x) => (x === ex ? { ...x, qty: x.qty + 1 } : x));
      return [...xs, { id: uid("i"), garmentId: gid, garment: garmentName(gid), serviceSlug: svc, service: serviceName(svc), qty: 1, rate: rateFor(d, pl, gid, svc), tag: "" }];
    });
  };
  const patch = (id: string, p: Partial<OrderItem>) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...p } : x)).filter((x) => x.qty > 0));

  const saveCustomer = () => {
    if (!newC.name || !/^\d{10}$/.test(newC.phone)) return;
    const id = uid("c");
    update((dd) => { dd.customers.push({ id, name: newC.name, phone: newC.phone, address: newC.address, area: "Malad", pincode: "400064", type: "b2c", priceListId: "pl-std", tags: [], createdAt: new Date().toISOString(), wallet: 0, points: 0 }); });
    setCustId(id); setNewC({ name: "", phone: "", address: "" }); setQ("");
  };

  const create = () => {
    if (!cust || !items.length) return;
    let id = "";
    const now = new Date();
    update((dd) => {
      id = nextOrderId(dd);
      let n = 0;
      const tagged = items.map((it) => ({ ...it, tag: `${id.split("-")[1]}-${++n}${it.qty > 1 ? `x${it.qty}` : ""}` }));
      dd.orders.push({
        id, customerId: cust.id, storeId: store === "all" ? dd.stores[0].id : store, source, items: tagged, discount, express,
        status: "received", createdAt: now.toISOString(), dueAt: new Date(now.getTime() + (express ? Math.max(1, days / 2) : days) * 864e5).toISOString(),
        address: cust.address, notes, history: [{ status: "received", at: now.toISOString() }],
      });
      if (pay.amount > 0) dd.payments.push({ id: uid("p"), orderId: id, amount: pay.amount, mode: pay.mode, at: now.toISOString(), by: "Counter" });
      const c = dd.customers.find((x) => x.id === cust.id)!;
      c.points += Math.floor(t.total / 100);
    });
    const o = getDB().orders.find((x) => x.id === id)!;
    const wa = notify("order_received", o);
    if (sendWa) window.open(wa, "_blank");
    location.href = `/admin/order/?id=${id}&new=1`;
  };

  return (
    <>
      <div className="topbar"><h1>New order</h1>
        <div className="tabs" style={{ margin: 0 }}>
          {(["walk_in", "pickup", "b2b"] as const).map((s) => <button key={s} className={source === s ? "on" : ""} onClick={() => setSource(s)}>{s === "walk_in" ? "Walk-in" : s === "pickup" ? "From pickup" : "Business"}</button>)}
        </div>
      </div>
      <div className="cols">
        <div style={{ display: "grid", gap: 20 }}>
          <div className="panel">
            <h2>Customer</h2>
            {cust ? (
              <div className="row between">
                <div><b>{cust.name}</b> · {cust.phone}<br /><span className="small muted">{cust.address} · {d.priceLists.find((p) => p.id === cust.priceListId)?.name} · {cust.points} points</span></div>
                <button className="btn ghost sm" onClick={() => setCustId("")}>Change</button>
              </div>
            ) : (
              <>
                <input placeholder="Search by name or mobile" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" />
                {matches.map((c) => (
                  <button key={c.id} className="list-item" style={{ display: "block", width: "100%", textAlign: "left", marginTop: 8, cursor: "pointer", font: "inherit" }} onClick={() => setCustId(c.id)}>
                    <b>{c.name}</b> · {c.phone} <span className="small muted">· {c.area}</span>
                  </button>
                ))}
                <details style={{ marginTop: 12 }}>
                  <summary style={{ cursor: "pointer", fontWeight: 600 }}>Add a new customer</summary>
                  <div className="grid g3" style={{ marginTop: 10 }}>
                    <input placeholder="Name" value={newC.name} onChange={(e) => setNewC({ ...newC, name: e.target.value })} />
                    <input placeholder="10 digit mobile" inputMode="tel" value={newC.phone} onChange={(e) => setNewC({ ...newC, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} />
                    <input placeholder="Address" value={newC.address} onChange={(e) => setNewC({ ...newC, address: e.target.value })} />
                  </div>
                  <button className="btn sm" style={{ marginTop: 10 }} onClick={saveCustomer}>Save customer</button>
                </details>
              </>
            )}
          </div>
          <div className="panel">
            <h2>Add garments</h2>
            <div className="tabs">{groups.map((g) => <button key={g} className={group === g ? "on" : ""} onClick={() => setGroup(g)}>{g}</button>)}</div>
            <div className="gpick">{garments.filter((g) => group === "All" || g.group === group).map((g) => <button key={g.id} onClick={() => add(g.id)}>{g.name}</button>)}</div>
          </div>
        </div>
        <div className="panel" style={{ position: "sticky", top: 16 }}>
          <h2>Bill</h2>
          {!items.length && <p className="muted">Tap garments to add them.</p>}
          {items.map((it) => (
            <div key={it.id} style={{ borderBottom: "1px solid var(--line)", padding: "10px 0", display: "grid", gap: 6 }}>
              <div className="row between"><b>{it.garment}</b><span>{inr(it.qty * it.rate)}</span></div>
              <div className="row">
                <select value={it.serviceSlug} onChange={(e) => patch(it.id, { serviceSlug: e.target.value, service: serviceName(e.target.value), rate: rateFor(d, pl, it.garmentId, e.target.value) })} style={{ flex: 1, minHeight: 38, padding: "4px 10px" }} aria-label="Service">
                  {availableServices(it.garmentId).map((s) => <option key={s} value={s}>{serviceName(s)}</option>)}
                </select>
                <span className="qty"><button onClick={() => patch(it.id, { qty: it.qty - 1 })} aria-label="Less">−</button>{it.qty}<button onClick={() => patch(it.id, { qty: it.qty + 1 })} aria-label="More">+</button></span>
                <input type="number" value={it.rate} onChange={(e) => patch(it.id, { rate: +e.target.value })} style={{ width: 80, minHeight: 38, padding: "4px 8px" }} aria-label="Rate" />
              </div>
              <input placeholder="Note: stain, missing button…" value={it.note || ""} onChange={(e) => patch(it.id, { note: e.target.value })} style={{ minHeight: 36, padding: "4px 10px", fontSize: 14 }} />
            </div>
          ))}
          <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
            <label className="row"><input type="checkbox" checked={express} onChange={(e) => setExpress(e.target.checked)} style={{ width: "auto", minHeight: 0 }} /> Express (+50%)</label>
            <div className="row between"><span>Discount (₹)</span><input type="number" value={discount} onChange={(e) => setDiscount(+e.target.value)} style={{ width: 100, minHeight: 38 }} /></div>
            <div className="row between"><span>Ready in (days)</span><input type="number" min={1} value={days} onChange={(e) => setDays(+e.target.value)} style={{ width: 100, minHeight: 38 }} /></div>
            <textarea placeholder="Order notes" value={notes} onChange={(e) => setNotes(e.target.value)} style={{ minHeight: 60 }} />
            <table style={{ fontSize: 14 }}><tbody>
              <tr><td>Subtotal ({t.pieces} pcs)</td><td className="num">{inr(t.subtotal)}</td></tr>
              {t.express > 0 && <tr><td>Express</td><td className="num">{inr(t.express)}</td></tr>}
              {discount > 0 && <tr><td>Discount</td><td className="num">−{inr(discount)}</td></tr>}
              <tr><td>CGST 9% + SGST 9%</td><td className="num">{inr(t.gst)}</td></tr>
              <tr><td><b>Total</b></td><td className="num"><b style={{ fontSize: 22 }}>{inr(t.total)}</b></td></tr>
            </tbody></table>
            <div className="row">
              <input type="number" placeholder="Advance paid" value={pay.amount || ""} onChange={(e) => setPay({ ...pay, amount: +e.target.value })} style={{ flex: 1, minHeight: 42 }} aria-label="Advance paid" />
              <select value={pay.mode} onChange={(e) => setPay({ ...pay, mode: e.target.value as PayMode })} style={{ width: 110, minHeight: 42 }} aria-label="Payment mode">
                {["upi", "cash", "card", "wallet"].map((m) => <option key={m} value={m}>{m.toUpperCase()}</option>)}
              </select>
              <button className="btn ghost sm" onClick={() => setPay({ ...pay, amount: t.total })}>Full</button>
            </div>
            <label className="row small"><input type="checkbox" checked={sendWa} onChange={(e) => setSendWa(e.target.checked)} style={{ width: "auto", minHeight: 0 }} /> Send receipt on WhatsApp</label>
            <button className="btn gold" disabled={!cust || !items.length} onClick={create}>Create order and print tags</button>
          </div>
        </div>
      </div>
    </>
  );
}
