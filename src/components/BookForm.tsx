"use client";
import { useEffect, useState } from "react";
import { brand, waLink } from "@/config/brand";
import { areas, services, servicePincodes, slots } from "@/lib/catalog";
import { getDB, nextOrderId, uid, update, type Order } from "@/lib/store";

export function BookForm() {
  const today = new Date();
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const [f, setF] = useState({ name: "", phone: "", address: "", area: "malad", pincode: "", date: iso(today), slot: slots[1], notes: "", svc: [] as string[] });
  const [done, setDone] = useState<Order | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    setF((x) => ({ ...x, area: q.get("area") || x.area, svc: q.get("service") ? [q.get("service")!] : x.svc }));
  }, []);
  const set = (k: string, v: unknown) => setF((x) => ({ ...x, [k]: v }));
  const toggle = (s: string) => set("svc", f.svc.includes(s) ? f.svc.filter((x) => x !== s) : [...f.svc, s]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !/^\d{10}$/.test(f.phone.replace(/\D/g, "").slice(-10))) return setErr("Please add your name and a 10 digit mobile number.");
    if (!servicePincodes.includes(f.pincode)) return setErr("Sorry, we don't pick up from that pincode yet. WhatsApp us and we'll try to help.");
    setErr("");
    const phone = f.phone.replace(/\D/g, "").slice(-10);
    const areaName = areas.find((a) => a.slug === f.area)!.name;
    let order!: Order;
    update((d) => {
      let c = d.customers.find((x) => x.phone === phone);
      if (!c) {
        c = { id: uid("c"), name: f.name.trim(), phone, address: f.address, area: areaName, pincode: f.pincode, type: "b2c", priceListId: "pl-std", tags: ["Website"], createdAt: new Date().toISOString(), wallet: 0, points: 0 };
        d.customers.push(c);
      }
      const now = new Date().toISOString();
      order = {
        id: nextOrderId(d), customerId: c.id, storeId: "st1", source: "online", items: [], discount: 0, express: false,
        status: "pickup_requested", createdAt: now, dueAt: new Date(Date.now() + 2 * 864e5).toISOString(),
        pickupDate: f.date, pickupSlot: f.slot, address: `${f.address}, ${areaName} ${f.pincode}`,
        notes: [f.svc.map((s) => services.find((x) => x.slug === s)?.name).join(", "), f.notes].filter(Boolean).join(". "),
        history: [{ status: "pickup_requested", at: now }],
      };
      d.orders.push(order);
    });
    setDone(order);
    void getDB;
  };

  if (done)
    return (
      <div className="card" style={{ border: "2px solid var(--ink)" }}>
        <span className="badge ready">Pickup booked</span>
        <h2 style={{ fontSize: "clamp(28px,3.4vw,44px)", marginTop: 12 }}>See you {done.pickupDate === iso(today) ? "today" : "on " + done.pickupDate}, {done.pickupSlot}.</h2>
        <p className="lead">Your order number is <b>{done.id}</b>. Our rider will call before arriving and count your pieces at the door.</p>
        <div className="row">
          <a className="btn" href={`/track/?id=${done.id}`}>Track this order</a>
          <a className="btn ghost" href={waLink(`Hi ${brand.name}, I just booked pickup ${done.id} for ${done.pickupDate}, ${done.pickupSlot}.`)} target="_blank" rel="noopener">Confirm on WhatsApp</a>
        </div>
      </div>
    );

  return (
    <form className="form card" onSubmit={submit} style={{ border: "2px solid var(--ink)" }}>
      <div className="grid g2">
        <div className="field"><label htmlFor="n">Your name</label><input id="n" value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" required /></div>
        <div className="field"><label htmlFor="p">Mobile number</label><input id="p" inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" placeholder="10 digit mobile" required /></div>
      </div>
      <div className="field"><label htmlFor="a">Pickup address</label><input id="a" value={f.address} onChange={(e) => set("address", e.target.value)} autoComplete="street-address" placeholder="Flat, building, road" required /></div>
      <div className="grid g2">
        <div className="field"><label htmlFor="ar">Area</label>
          <select id="ar" value={f.area} onChange={(e) => set("area", e.target.value)}>{areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}</select></div>
        <div className="field"><label htmlFor="pc">Pincode</label><input id="pc" inputMode="numeric" maxLength={6} value={f.pincode} onChange={(e) => set("pincode", e.target.value)} placeholder={areas.find((a) => a.slug === f.area)?.pincodes.join(", ")} required /></div>
      </div>
      <div className="grid g2">
        <div className="field"><label htmlFor="d">Pickup date</label><input id="d" type="date" min={iso(today)} value={f.date} onChange={(e) => set("date", e.target.value)} /></div>
        <div className="field"><label htmlFor="s">Time slot</label>
          <select id="s" value={f.slot} onChange={(e) => set("slot", e.target.value)}>{slots.map((s) => <option key={s}>{s}</option>)}</select></div>
      </div>
      <div className="field"><span className="lbl">What do you need? (optional)</span>
        <div className="check-grid">{services.map((s) => <label key={s.slug}><input type="checkbox" checked={f.svc.includes(s.slug)} onChange={() => toggle(s.slug)} />{s.name}</label>)}</div>
      </div>
      <div className="field"><label htmlFor="no">Anything we should know?</label><textarea id="no" value={f.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Stains, delicate fabrics, gate code…" /></div>
      {err && <p className="notice" role="alert">{err}</p>}
      <div className="row"><button className="btn gold" type="submit">Confirm free pickup</button><span className="small muted">No payment now. Pay on delivery.</span></div>
    </form>
  );
}
