"use client";
import { useState } from "react";
import { inr, orderTotals, uid, update, useDB } from "@/lib/store";

export default function Stores() {
  const d = useDB();
  const [s, setS] = useState({ name: "", area: "", address: "", franchise: true });
  const [r, setR] = useState({ name: "", phone: "", storeId: d.stores[0].id });
  return (
    <>
      <div className="topbar"><h1>Stores & team</h1></div>
      <div className="grid g3" style={{ marginBottom: 20 }}>
        {d.stores.map((st) => { const os = d.orders.filter((o) => o.storeId === st.id && o.status !== "cancelled"); const ids = new Set(os.map((o) => o.id)); const c = d.payments.filter((p) => ids.has(p.orderId)).reduce((a, p) => a + p.amount, 0); const e = d.expenses.filter((x) => x.storeId === st.id).reduce((a, x) => a + x.amount, 0); return (
          <div className="panel" key={st.id}>
            <div className="row between"><h2 style={{ margin: 0 }}>{st.name}</h2><span className="badge">{st.isFranchise ? "Franchise" : "Company owned"}</span></div>
            <p className="small muted">{st.address} · {st.manager}</p>
            <table style={{ fontSize: 14 }}><tbody>
              <tr><td>Orders</td><td className="num">{os.length}</td></tr>
              <tr><td>Sales</td><td className="num">{inr(os.reduce((a, o) => a + orderTotals(o).total, 0))}</td></tr>
              <tr><td>Collected</td><td className="num">{inr(c)}</td></tr>
              <tr><td>Expenses</td><td className="num">{inr(e)}</td></tr>
              <tr><td><b>Net</b></td><td className="num"><b>{inr(c - e)}</b></td></tr>
              <tr><td>Riders</td><td className="num">{d.riders.filter((x) => x.storeId === st.id).length}</td></tr>
            </tbody></table>
          </div>); })}
      </div>
      <div className="grid g2">
        <div className="panel">
          <h2>Add a store or franchise</h2>
          <div className="form">
            <input placeholder="Store name" value={s.name} onChange={(e) => setS({ ...s, name: e.target.value })} aria-label="Store name" />
            <input placeholder="Area" value={s.area} onChange={(e) => setS({ ...s, area: e.target.value })} aria-label="Area" />
            <input placeholder="Address" value={s.address} onChange={(e) => setS({ ...s, address: e.target.value })} aria-label="Address" />
            <label className="row"><input type="checkbox" checked={s.franchise} onChange={(e) => setS({ ...s, franchise: e.target.checked })} style={{ width: "auto", minHeight: 0 }} /> Franchise store</label>
            <button className="btn" onClick={() => { if (!s.name) return; update((dd) => dd.stores.push({ id: uid("st"), name: s.name, area: s.area, address: s.address, manager: "", isFranchise: s.franchise })); setS({ name: "", area: "", address: "", franchise: true }); }}>Add store</button>
          </div>
        </div>
        <div className="panel scroll">
          <h2>Riders</h2>
          <table><thead><tr><th>Name</th><th>Phone</th><th>Store</th><th>Active</th></tr></thead>
            <tbody>{d.riders.map((x) => <tr key={x.id}><td>{x.name}</td><td>{x.phone}</td><td className="small">{d.stores.find((y) => y.id === x.storeId)?.name}</td><td><input type="checkbox" checked={x.active} onChange={(e) => update((dd) => { dd.riders.find((y) => y.id === x.id)!.active = e.target.checked; })} style={{ width: "auto", minHeight: 0 }} aria-label="Active" /></td></tr>)}</tbody></table>
          <div className="row" style={{ marginTop: 12 }}>
            <input placeholder="Rider name" value={r.name} onChange={(e) => setR({ ...r, name: e.target.value })} style={{ flex: 1 }} aria-label="Rider name" />
            <input placeholder="Phone" value={r.phone} onChange={(e) => setR({ ...r, phone: e.target.value })} style={{ flex: 1 }} aria-label="Rider phone" />
            <select value={r.storeId} onChange={(e) => setR({ ...r, storeId: e.target.value })} style={{ flex: 1 }} aria-label="Store">{d.stores.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
            <button className="btn sm" onClick={() => { if (!r.name) return; update((dd) => dd.riders.push({ id: uid("r"), name: r.name, phone: r.phone, storeId: r.storeId, active: true })); setR({ ...r, name: "", phone: "" }); }}>Add rider</button>
          </div>
        </div>
      </div>
    </>
  );
}
