"use client";
import { useState } from "react";
import { WORKSHOP_STAGES, fmtDate, setStatus, statusLabel, useDB } from "@/lib/store";
import { useStoreFilter } from "@/components/ui";

export default function Workshop() {
  const d = useDB();
  const [store] = useStoreFilter();
  const [scan, setScan] = useState("");
  const [msg, setMsg] = useState("");
  const orders = d.orders.filter((o) => (store === "all" || o.storeId === store) && WORKSHOP_STAGES.includes(o.status));
  const advance = (id: string) => {
    const o = d.orders.find((x) => x.id === id)!;
    const i = WORKSHOP_STAGES.indexOf(o.status);
    if (i < WORKSHOP_STAGES.length - 1) setStatus(id, WORKSHOP_STAGES[i + 1]);
  };
  const onScan = (e: React.FormEvent) => {
    e.preventDefault();
    const s = scan.trim().toUpperCase();
    const o = d.orders.find((x) => x.id === s || x.items.some((i) => i.tag.toUpperCase() === s) || x.id === `FF-${s.split("-")[0]}`);
    if (!o || !WORKSHOP_STAGES.includes(o.status)) setMsg(`No workshop order found for ${s}.`);
    else { advance(o.id); setMsg(`${o.id} moved from ${statusLabel[o.status]} to the next stage.`); }
    setScan("");
  };
  const now = Date.now();
  return (
    <>
      <div className="topbar"><h1>Workshop</h1>
        <form onSubmit={onScan} className="row">
          <input placeholder="Scan or type a tag / order no." value={scan} onChange={(e) => setScan(e.target.value)} style={{ width: 280 }} aria-label="Scan tag" autoFocus />
          <button className="btn sm">Move to next stage</button>
        </form>
      </div>
      {msg && <p className="notice" aria-live="polite" style={{ marginBottom: 14 }}>{msg}</p>}
      <div className="kanban">
        {WORKSHOP_STAGES.map((s) => {
          const list = orders.filter((o) => o.status === s);
          return (
            <div className="kcol" key={s}>
              <h3><span>{statusLabel[s]}</span><span>{list.length}</span></h3>
              {list.map((o) => {
                const late = new Date(o.dueAt).getTime() < now;
                return (
                  <div key={o.id} className={`kcard ${late ? "late" : ""}`}>
                    <div className="row between"><a href={`/admin/order/?id=${o.id}`}><b>{o.id}</b></a>{o.express && <span className="badge bad">Express</span>}</div>
                    <div className="small muted">{o.items.reduce((a, i) => a + i.qty, 0)} pcs · due {fmtDate(o.dueAt)}{late && " · late"}</div>
                    <div className="small" style={{ margin: "6px 0" }}>{o.items.map((i) => `${i.qty}× ${i.garment}`).join(", ")}</div>
                    {s !== "ready" && <button className="btn sm" style={{ width: "100%" }} onClick={() => advance(o.id)}>Next: {statusLabel[WORKSHOP_STAGES[WORKSHOP_STAGES.indexOf(s) + 1]]}</button>}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </>
  );
}
