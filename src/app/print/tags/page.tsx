"use client";
import { brand } from "@/config/brand";
import { fmtDate, useDB } from "@/lib/store";
import { useQuery } from "@/components/ui";

/** One small tag per garment piece, sized for a 50 x 25 mm thermal label. */
export default function Tags() {
  const d = useDB();
  const id = useQuery("id");
  const o = d.orders.find((x) => x.id === id);
  if (!id) return null;
  if (!o) return <p style={{ padding: 24 }}>Order not found.</p>;
  const c = d.customers.find((x) => x.id === o.customerId)!;
  const total = o.items.reduce((s, i) => s + i.qty, 0);
  let n = 0;
  const tags = o.items.flatMap((i) => Array.from({ length: i.qty }, () => ({ ...i, n: ++n })));
  return (
    <div style={{ padding: 24 }}>
      <div className="no-print row" style={{ marginBottom: 20 }}><button className="btn" onClick={() => window.print()}>Print {total} tags</button><a className="btn ghost" href={`/admin/order/?id=${o.id}`}>Back to order</a></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {tags.map((t) => (
          <div key={t.n} style={{ width: "50mm", height: "25mm", border: "1px dashed #999", padding: "2mm 3mm", fontSize: 10, lineHeight: 1.25, display: "flex", flexDirection: "column", justifyContent: "space-between", breakInside: "avoid" }}>
            <div className="row between" style={{ gap: 4 }}><b style={{ fontSize: 13 }}>{o.id}</b><b>{t.n}/{total}</b></div>
            <div>{t.garment} · {t.service}</div>
            <div className="row between" style={{ gap: 4 }}><span>{c.name.split(" ")[0]} · {fmtDate(o.dueAt)}</span><span>{o.express ? "EXPRESS" : brand.shortName}</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}
