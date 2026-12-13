"use client";
import { useState } from "react";
import { fmtDateTime, uid, update, useDB, type LinenClient } from "@/lib/store";

export default function Linen() {
  const d = useDB();
  const [cid, setCid] = useState(d.linenClients[0]?.id || "");
  const [dir, setDir] = useState<"in" | "out">("in");
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [note, setNote] = useState("");
  const [nc, setNc] = useState({ name: "", kind: "hotel" as LinenClient["kind"], items: "Bedsheet, Pillow cover, Bath towel" });
  const cl = d.linenClients.find((c) => c.id === cid);
  const batches = d.linenBatches.filter((b) => b.clientId === cid).sort((a, b) => b.at.localeCompare(a.at));
  const sum = (dir: "in" | "out", item: string) => batches.filter((b) => b.direction === dir).reduce((s, b) => s + (b.items[item] || 0), 0);
  return (
    <>
      <div className="topbar"><h1>Business linen</h1>
        <select value={cid} onChange={(e) => setCid(e.target.value)} style={{ maxWidth: 320 }} aria-label="Client">{d.linenClients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
      {cl && (
        <div className="cols">
          <div style={{ display: "grid", gap: 20 }}>
            <div className="panel scroll">
              <h2>Linen with us right now</h2>
              <table>
                <thead><tr><th>Item</th><th className="num">Par level</th><th className="num">Received</th><th className="num">Returned</th><th className="num">With us</th></tr></thead>
                <tbody>{Object.keys(cl.par).map((it) => { const inn = sum("in", it), out = sum("out", it); return (
                  <tr key={it}><td>{it}</td><td className="num">{cl.par[it]}</td><td className="num">{inn}</td><td className="num">{out}</td><td className="num"><b style={{ color: inn - out > 0 ? "var(--coral)" : undefined }}>{inn - out}</b></td></tr>); })}</tbody>
              </table>
            </div>
            <div className="panel">
              <h2>Batch history</h2>
              {batches.map((b) => <div key={b.id} style={{ borderBottom: "1px solid var(--line)", padding: "8px 0" }}>
                <span className={`badge ${b.direction === "in" ? "warn" : "ready"}`}>{b.direction === "in" ? "Collected" : "Returned"}</span> <span className="small muted">{fmtDateTime(b.at)}</span>
                <div className="small">{Object.entries(b.items).map(([k, v]) => `${v} ${k}`).join(", ")}</div>
                {b.note && <div className="small" style={{ color: "var(--coral)" }}>{b.note}</div>}
              </div>)}
            </div>
          </div>
          <div style={{ display: "grid", gap: 20 }}>
            <div className="panel">
              <h2>Record a batch</h2>
              <div className="tabs"><button className={dir === "in" ? "on" : ""} onClick={() => setDir("in")}>Collected from client</button><button className={dir === "out" ? "on" : ""} onClick={() => setDir("out")}>Returned to client</button></div>
              {Object.keys(cl.par).map((it) => <div key={it} className="row between" style={{ marginBottom: 8 }}><span>{it}</span><input type="number" min={0} value={counts[it] || ""} onChange={(e) => setCounts({ ...counts, [it]: +e.target.value })} style={{ width: 100, minHeight: 40 }} aria-label={it} /></div>)}
              <input placeholder="Note: stains, damage, shortages" value={note} onChange={(e) => setNote(e.target.value)} aria-label="Note" />
              <button className="btn" style={{ marginTop: 10 }} onClick={() => { const items = Object.fromEntries(Object.entries(counts).filter(([, v]) => v > 0)); if (!Object.keys(items).length) return; update((dd) => dd.linenBatches.push({ id: uid("lb"), clientId: cl.id, direction: dir, items, at: new Date().toISOString(), note })); setCounts({}); setNote(""); }}>Save batch</button>
            </div>
            <div className="panel">
              <h2>Add a business client</h2>
              <div className="form">
                <input placeholder="Hotel / hospital name" value={nc.name} onChange={(e) => setNc({ ...nc, name: e.target.value })} aria-label="Client name" />
                <select value={nc.kind} onChange={(e) => setNc({ ...nc, kind: e.target.value as LinenClient["kind"] })} aria-label="Kind">{["hotel", "hospital", "hostel", "salon"].map((k) => <option key={k}>{k}</option>)}</select>
                <input value={nc.items} onChange={(e) => setNc({ ...nc, items: e.target.value })} aria-label="Items" />
                <button className="btn ghost" onClick={() => { if (!nc.name) return; const id = uid("l"); update((dd) => dd.linenClients.push({ id, name: nc.name, kind: nc.kind, contact: "", par: Object.fromEntries(nc.items.split(",").map((s) => [s.trim(), 50])) })); setCid(id); setNc({ ...nc, name: "" }); }}>Add client</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
