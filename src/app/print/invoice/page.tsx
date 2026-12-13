"use client";
import { brand } from "@/config/brand";
import { LogoMark } from "@/components/Logo";
import { fmtDate, inr, orderTotals, paidFor, useDB } from "@/lib/store";
import { useQuery } from "@/components/ui";

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function words(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : "");
  if (n < 1000) return ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + words(n % 100) : "");
  if (n < 100000) return words(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + words(n % 1000) : "");
  return words(Math.floor(n / 100000)) + " lakh" + (n % 100000 ? " " + words(n % 100000) : "");
}

export default function Invoice() {
  const d = useDB();
  const id = useQuery("id");
  const proforma = useQuery("proforma");
  const o = d.orders.find((x) => x.id === id);
  if (!id) return null;
  if (!o) return <p style={{ padding: 24 }}>Order not found.</p>;
  const c = d.customers.find((x) => x.id === o.customerId)!;
  const t = orderTotals(o);
  const paid = paidFor(d, o.id);
  const a = brand.address;
  const store = d.stores.find((s) => s.id === o.storeId);
  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: 32, fontSize: 14 }}>
      <div className="no-print row" style={{ marginBottom: 20 }}><button className="btn" onClick={() => window.print()}>Print</button><a className="btn ghost" href={`/admin/order/?id=${o.id}`}>Back to order</a></div>
      <div className="row between" style={{ alignItems: "flex-start", borderBottom: "3px solid var(--ink)", paddingBottom: 16 }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <LogoMark size={56} />
          <div><b style={{ fontFamily: "var(--display)", fontSize: 22 }}>{brand.name}</b><br />{brand.legalName}<br />{store?.name}, {a.street}, {a.locality}, {a.city} {a.postalCode}<br />{brand.phone} · {brand.email}<br />GSTIN {brand.gstin}</div>
        </div>
        <div style={{ textAlign: "right" }}><b style={{ fontFamily: "var(--display)", fontSize: 24 }}>{proforma ? "Estimate" : "Tax invoice"}</b><br />No. {o.id}<br />Date {fmtDate(o.createdAt)}<br />Due {fmtDate(o.dueAt)}<br />Place of supply: Maharashtra (27)</div>
      </div>
      <div style={{ margin: "16px 0" }}><b>Bill to</b><br />{c.name} · {c.phone}<br />{o.address || c.address}{c.gstin && <><br />GSTIN {c.gstin}</>}</div>
      <table>
        <thead><tr><th>#</th><th>Item</th><th>Service</th><th>SAC</th><th className="num">Qty</th><th className="num">Rate</th><th className="num">Amount</th></tr></thead>
        <tbody>{o.items.map((i, k) => <tr key={i.id}><td>{k + 1}</td><td>{i.garment}<br /><span className="small muted">Tag {i.tag}</span></td><td>{i.service}</td><td>{brand.sac}</td><td className="num">{i.qty}</td><td className="num">{inr(i.rate)}</td><td className="num">{inr(i.qty * i.rate)}</td></tr>)}</tbody>
      </table>
      <table style={{ width: 320, marginLeft: "auto", marginTop: 12 }}><tbody>
        <tr><td>Subtotal</td><td className="num">{inr(t.subtotal)}</td></tr>
        {t.express > 0 && <tr><td>Express charge</td><td className="num">{inr(t.express)}</td></tr>}
        {o.discount > 0 && <tr><td>Discount</td><td className="num">−{inr(o.discount)}</td></tr>}
        <tr><td>Taxable value</td><td className="num">{inr(t.taxable)}</td></tr>
        <tr><td>CGST 9%</td><td className="num">₹{t.cgst.toFixed(2)}</td></tr>
        <tr><td>SGST 9%</td><td className="num">₹{t.sgst.toFixed(2)}</td></tr>
        <tr><td><b>Total</b></td><td className="num"><b>{inr(t.total)}</b></td></tr>
        <tr><td>Paid</td><td className="num">{inr(paid)}</td></tr>
        <tr><td><b>Balance due</b></td><td className="num"><b>{inr(Math.max(0, t.total - paid))}</b></td></tr>
      </tbody></table>
      <p style={{ marginTop: 12 }}>Amount in words: <b style={{ textTransform: "capitalize" }}>{words(t.total)} rupees only</b></p>
      <p className="small muted" style={{ marginTop: 24 }}>Garments not collected within 30 days may attract storage charges. We take utmost care, but are not liable for colour bleeding or shrinkage due to fabric quality. Thank you for choosing {brand.name}!</p>
    </div>
  );
}
