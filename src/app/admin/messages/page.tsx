"use client";
import { useState } from "react";
import { fmtDateTime, orderTotals, uid, update, useDB, type Campaign } from "@/lib/store";

const SEG: Record<Campaign["segment"], string> = { all: "All customers", inactive_30: "No order in 30 days", high_value: "Spent over ₹2,000", b2b: "Business customers", new: "Joined in last 30 days" };

export default function Messages() {
  const d = useDB();
  const [tab, setTab] = useState<"campaigns" | "templates" | "log">("campaigns");
  const [c, setC] = useState({ name: "", segment: "all" as Campaign["segment"], text: "Hi {name}, " });
  const [open, setOpen] = useState<string | null>(null);
  const now = Date.now();
  const audience = (seg: Campaign["segment"]) => d.customers.filter((cu) => {
    const os = d.orders.filter((o) => o.customerId === cu.id);
    const last = os.map((o) => o.createdAt).sort().pop();
    const spent = os.reduce((s, o) => s + orderTotals(o).total, 0);
    return seg === "all" || (seg === "inactive_30" && (!last || now - new Date(last).getTime() > 30 * 864e5)) || (seg === "high_value" && spent > 2000) || (seg === "b2b" && cu.type === "b2b") || (seg === "new" && now - new Date(cu.createdAt).getTime() < 30 * 864e5);
  });
  return (
    <>
      <div className="topbar"><h1>WhatsApp & campaigns</h1></div>
      <p className="notice" style={{ marginBottom: 16 }}>In this demo each message opens WhatsApp with the text ready to send. With the WhatsApp Business API connected, the same templates send automatically on every status change.</p>
      <div className="tabs">{(["campaigns", "templates", "log"] as const).map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t === "log" ? "Sent messages" : t === "templates" ? "Order templates" : "Campaigns"}</button>)}</div>
      {tab === "campaigns" && (
        <div className="cols">
          <div style={{ display: "grid", gap: 14 }}>
            {d.campaigns.map((cm) => { const aud = audience(cm.segment); return (
              <div className="panel" key={cm.id}>
                <div className="row between"><h2 style={{ margin: 0 }}>{cm.name}</h2><span className="badge">{SEG[cm.segment]} · {aud.length}</span></div>
                <p style={{ marginTop: 10 }}>{cm.text}</p>
                {cm.sentAt && <p className="small muted">Last sent {fmtDateTime(cm.sentAt)} to {cm.sentTo} customers</p>}
                <button className="btn sm" onClick={() => { setOpen(open === cm.id ? null : cm.id); update((dd) => { const x = dd.campaigns.find((y) => y.id === cm.id)!; x.sentAt = new Date().toISOString(); x.sentTo = aud.length; aud.forEach((cu) => dd.messages.unshift({ id: uid("m"), to: cu.phone, customerId: cu.id, channel: "whatsapp", template: `campaign:${cm.name}`, text: cm.text.replaceAll("{name}", cu.name.split(" ")[0]), at: new Date().toISOString() })); }); }}>Send to {aud.length}</button>
                {open === cm.id && <ul className="small" style={{ marginTop: 10, paddingLeft: 18 }}>{aud.map((cu) => <li key={cu.id}><a href={`https://wa.me/91${cu.phone}?text=${encodeURIComponent(cm.text.replaceAll("{name}", cu.name.split(" ")[0]))}`} target="_blank" rel="noopener">Open chat with {cu.name}</a></li>)}</ul>}
              </div>); })}
          </div>
          <div className="panel">
            <h2>New campaign</h2>
            <div className="form">
              <input placeholder="Campaign name" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} aria-label="Campaign name" />
              <select value={c.segment} onChange={(e) => setC({ ...c, segment: e.target.value as Campaign["segment"] })} aria-label="Audience">{Object.entries(SEG).map(([k, v]) => <option key={k} value={k}>{v} ({audience(k as Campaign["segment"]).length})</option>)}</select>
              <textarea value={c.text} onChange={(e) => setC({ ...c, text: e.target.value })} aria-label="Message" />
              <span className="small muted">Use {"{name}"} for the customer's first name.</span>
              <button className="btn" onClick={() => { if (!c.name) return; update((dd) => dd.campaigns.unshift({ id: uid("cm"), ...c })); setC({ name: "", segment: "all", text: "Hi {name}, " }); }}>Save campaign</button>
            </div>
          </div>
        </div>
      )}
      {tab === "templates" && (
        <div className="grid g2">
          {Object.entries(d.templates).map(([k, v]) => (
            <div className="panel" key={k}>
              <h2 style={{ textTransform: "capitalize" }}>{k.replaceAll("_", " ")}</h2>
              <textarea defaultValue={v} onBlur={(e) => update((dd) => { dd.templates[k] = e.target.value; })} aria-label={k} />
              <p className="small muted" style={{ marginTop: 6 }}>Fields: {"{name} {order} {items} {total} {paid} {due} {rider} {date} {slot} {link}"}</p>
            </div>
          ))}
        </div>
      )}
      {tab === "log" && (
        <div className="panel scroll">
          <table><thead><tr><th>When</th><th>To</th><th>Type</th><th>Message</th></tr></thead>
            <tbody>{d.messages.slice(0, 200).map((m) => <tr key={m.id}><td className="small">{fmtDateTime(m.at)}</td><td className="small">{d.customers.find((x) => x.id === m.customerId)?.name || m.to}</td><td className="small">{m.template}</td><td className="small">{m.text}</td></tr>)}</tbody></table>
          {!d.messages.length && <p className="muted">No messages yet. Change an order's status to send one.</p>}
        </div>
      )}
    </>
  );
}
