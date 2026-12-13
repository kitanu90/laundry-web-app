"use client";
import { fmtDate, inr, notify, orderTotals, paidFor, setStatus, update, useDB, type Order } from "@/lib/store";
import { StatusBadge, useStoreFilter } from "@/components/ui";

export default function Pickups() {
  const d = useDB();
  const [store] = useStoreFilter();
  const mine = d.orders.filter((o) => store === "all" || o.storeId === store);
  const pick = mine.filter((o) => o.status === "pickup_requested").sort((a, b) => (a.pickupDate || "").localeCompare(b.pickupDate || ""));
  const drop = mine.filter((o) => o.status === "ready" || o.status === "out_for_delivery");
  const riders = d.riders.filter((r) => r.active);
  const cust = (id: string) => d.customers.find((c) => c.id === id)!;
  const assign = (o: Order, field: "riderId" | "deliveryRiderId", rid: string) =>
    update((dd) => { const x = dd.orders.find((y) => y.id === o.id)!; x[field] = rid || undefined; if (field === "riderId") x.riderAccepted = undefined; });
  const load = (rid: string) => mine.filter((o) => (o.status === "pickup_requested" && o.riderId === rid) || (o.status === "out_for_delivery" && o.deliveryRiderId === rid)).length;
  return (
    <>
      <div className="topbar"><h1>Pickups & delivery</h1><a className="btn ghost sm" href="/rider/">Open rider app</a></div>
      <div className="stats">{riders.map((r) => <div className="stat" key={r.id}><span className="muted small">{r.name}</span><b>{load(r.id)}</b><span className="small muted">jobs on the road</span></div>)}</div>
      <div className="panel scroll" style={{ marginBottom: 20 }}>
        <h2>Pickup requests ({pick.length})</h2>
        <table>
          <thead><tr><th>Order</th><th>Customer and address</th><th>Slot</th><th>Rider</th><th>Rider status</th><th /></tr></thead>
          <tbody>{pick.map((o) => { const c = cust(o.customerId); return (
            <tr key={o.id}>
              <td><a href={`/admin/order/?id=${o.id}`}>{o.id}</a><br /><span className="small muted">{o.source}</span></td>
              <td>{c.name} · {c.phone}<br /><span className="small muted">{o.address}</span>{o.notes && <><br /><span className="small">{o.notes}</span></>}</td>
              <td className="small">{o.pickupDate}<br />{o.pickupSlot}</td>
              <td><select value={o.riderId || ""} onChange={(e) => assign(o, "riderId", e.target.value)} style={{ minHeight: 40, minWidth: 130 }} aria-label="Assign rider"><option value="">Assign…</option>{riders.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></td>
              <td>{!o.riderId ? <span className="badge warn">Unassigned</span> : o.riderAccepted === true ? <span className="badge ready">Accepted</span> : o.riderAccepted === false ? <span className="badge bad">Rejected</span> : <span className="badge">Sent to rider</span>}</td>
              <td><button className="btn ghost sm" onClick={() => window.open(notify("pickup_confirmed", o), "_blank")}>WhatsApp</button></td>
            </tr>); })}</tbody>
        </table>
        {!pick.length && <p className="muted">No pickup requests right now.</p>}
      </div>
      <div className="panel scroll">
        <h2>Deliveries ({drop.length})</h2>
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Status</th><th className="num">To collect</th><th>Rider</th><th /></tr></thead>
          <tbody>{drop.map((o) => { const c = cust(o.customerId); const bal = orderTotals(o).total - paidFor(d, o.id); return (
            <tr key={o.id}>
              <td><a href={`/admin/order/?id=${o.id}`}>{o.id}</a><br /><span className="small muted">due {fmtDate(o.dueAt)}</span></td>
              <td>{c.name}<br /><span className="small muted">{o.address || c.address}</span></td>
              <td><StatusBadge s={o.status} /></td>
              <td className="num">{bal > 0 ? inr(bal) : "Paid"}</td>
              <td><select value={o.deliveryRiderId || ""} onChange={(e) => assign(o, "deliveryRiderId", e.target.value)} style={{ minHeight: 40, minWidth: 130 }} aria-label="Delivery rider"><option value="">Assign…</option>{riders.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></td>
              <td>{o.status === "ready" ? <button className="btn sm" disabled={!o.deliveryRiderId} onClick={() => setStatus(o.id, "out_for_delivery")}>Send out</button> : <button className="btn sm" onClick={() => setStatus(o.id, "delivered")}>Delivered</button>}</td>
            </tr>); })}</tbody>
        </table>
      </div>
    </>
  );
}
