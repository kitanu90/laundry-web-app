"use client";
import { useState } from "react";
import { garments, services } from "@/lib/catalog";
import { availableServices, rateFor, uid, update, useDB, type PriceList } from "@/lib/store";

export default function Pricing() {
  const d = useDB();
  const [pl, setPl] = useState(d.priceLists[0].id);
  const [n, setN] = useState({ name: "", kind: "region" as PriceList["kind"], m: 1 });
  const list = d.priceLists.find((p) => p.id === pl)!;
  const cols = services.filter((s) => garments.some((g) => availableServices(g.id).includes(s.slug)));
  return (
    <>
      <div className="topbar"><h1>Services & price lists</h1></div>
      <div className="tabs">{d.priceLists.map((p) => <button key={p.id} className={pl === p.id ? "on" : ""} onClick={() => setPl(p.id)}>{p.name}</button>)}</div>
      <div className="cols">
        <div className="panel scroll">
          <h2>{list.name} <span className="badge">{list.kind.toUpperCase()}</span></h2>
          <p className="small muted">Edit any rate. New orders for customers on this list use these prices.</p>
          <table>
            <thead><tr><th>Garment</th>{cols.map((s) => <th key={s.slug} className="num">{s.name}</th>)}</tr></thead>
            <tbody>{garments.map((g) => <tr key={g.id}><td>{g.name}</td>{cols.map((s) => <td key={s.slug} className="num">
              {availableServices(g.id).includes(s.slug) ? <input type="number" value={rateFor(d, pl, g.id, s.slug)} onChange={(e) => update((dd) => { dd.priceLists.find((p) => p.id === pl)!.rates[`${g.id}|${s.slug}`] = +e.target.value; })} style={{ width: 80, minHeight: 36, padding: "4px 8px", textAlign: "right" }} aria-label={`${g.name} ${s.name}`} /> : "–"}
            </td>)}</tr>)}</tbody>
          </table>
        </div>
        <div style={{ display: "grid", gap: 20 }}>
          <div className="panel">
            <h2>New price list</h2>
            <p className="small muted">For an area, a business client or a franchise. Starts from the standard rates times a multiplier.</p>
            <div className="form">
              <input placeholder="Name, e.g. Goregaon East" value={n.name} onChange={(e) => setN({ ...n, name: e.target.value })} aria-label="Name" />
              <select value={n.kind} onChange={(e) => setN({ ...n, kind: e.target.value as PriceList["kind"] })} aria-label="Kind"><option value="b2c">Individuals (B2C)</option><option value="b2b">Business (B2B)</option><option value="region">Area / region</option></select>
              <input type="number" step="0.05" value={n.m} onChange={(e) => setN({ ...n, m: +e.target.value })} aria-label="Multiplier" />
              <button className="btn" onClick={() => { if (!n.name) return; const id = uid("pl"); update((dd) => { const base = dd.priceLists[0].rates; dd.priceLists.push({ id, name: n.name, kind: n.kind, multiplier: n.m, rates: Object.fromEntries(Object.entries(base).map(([k, v]) => [k, Math.round(v * n.m)])) }); }); setPl(id); }}>Create</button>
            </div>
          </div>
          <div className="panel">
            <h2>Services offered</h2>
            {services.map((s) => <div key={s.slug} className="row between" style={{ padding: "6px 0", borderBottom: "1px solid var(--line)" }}><span>{s.name}</span><span className="small muted">{s.turnaround}</span></div>)}
            <p className="small muted" style={{ marginTop: 8 }}>Service names, descriptions and turnaround live in src/lib/catalog.ts and feed the website too.</p>
          </div>
        </div>
      </div>
    </>
  );
}
