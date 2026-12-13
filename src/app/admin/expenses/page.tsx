"use client";
import { useState } from "react";
import { fmtDate, inr, uid, update, useDB } from "@/lib/store";
import { useStoreFilter } from "@/components/ui";

const CATS = ["Rent", "Electricity", "Water", "Detergent & chemicals", "Salaries", "Fuel", "Packaging", "Repairs", "Marketing", "Other"];

export default function Expenses() {
  const d = useDB();
  const [store] = useStoreFilter();
  const [f, setF] = useState({ category: CATS[0], amount: 0, note: "", storeId: "" });
  const list = d.expenses.filter((e) => store === "all" || e.storeId === store).sort((a, b) => b.at.localeCompare(a.at));
  const byCat = CATS.map((c) => [c, list.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0)] as const).filter(([, v]) => v);
  const max = Math.max(1, ...byCat.map((x) => x[1]));
  return (
    <>
      <div className="topbar"><h1>Expenses</h1></div>
      <div className="cols">
        <div className="panel scroll">
          <table>
            <thead><tr><th>Date</th><th>Category</th><th>Store</th><th>Note</th><th>By</th><th className="num">Amount</th><th /></tr></thead>
            <tbody>{list.map((e) => <tr key={e.id}><td className="small">{fmtDate(e.at)}</td><td>{e.category}</td><td className="small">{d.stores.find((s) => s.id === e.storeId)?.name}</td><td className="small">{e.note}</td><td className="small">{e.by}</td><td className="num">{inr(e.amount)}</td>
              <td><button className="btn ghost sm" onClick={() => update((dd) => { dd.expenses = dd.expenses.filter((x) => x.id !== e.id); })} aria-label="Remove">Remove</button></td></tr>)}</tbody>
          </table>
        </div>
        <div style={{ display: "grid", gap: 20 }}>
          <div className="panel">
            <h2>Add expense</h2>
            <div className="form">
              <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} aria-label="Category">{CATS.map((c) => <option key={c}>{c}</option>)}</select>
              <input type="number" placeholder="Amount" value={f.amount || ""} onChange={(e) => setF({ ...f, amount: +e.target.value })} aria-label="Amount" />
              <select value={f.storeId} onChange={(e) => setF({ ...f, storeId: e.target.value })} aria-label="Store"><option value="">{store === "all" ? d.stores[0].name : d.stores.find((s) => s.id === store)?.name}</option>{d.stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
              <input placeholder="Note" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} aria-label="Note" />
              <button className="btn" onClick={() => { if (!f.amount) return; update((dd) => dd.expenses.push({ id: uid("e"), storeId: f.storeId || (store === "all" ? dd.stores[0].id : store), category: f.category, amount: f.amount, note: f.note, at: new Date().toISOString(), by: "Owner" })); setF({ ...f, amount: 0, note: "" }); }}>Save</button>
            </div>
          </div>
          <div className="panel"><h2>By category</h2><div className="bars">{byCat.map(([c, v]) => <div key={c} className="bar" style={{ gridTemplateColumns: "140px minmax(0,1fr) 80px" }}><span>{c}</span><i style={{ width: `${(v / max) * 100}%`, background: "var(--coral)" }} /><span className="num">{inr(v)}</span></div>)}</div></div>
        </div>
      </div>
    </>
  );
}
