import type { Metadata } from "next";
import { waLink } from "@/config/brand";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Linen & Uniform Laundry for Hotels, Hospitals and Offices in Mumbai",
  description: "Commercial laundry for hotels, hospitals, salons, hostels and offices in Malad and nearby. Linen tracking, par levels, scheduled pickups and monthly GST invoices.",
  alternates: { canonical: "/business/" },
};

const segs = [
  ["Hotels & homestays", "Bed linen, towels and F&B linen on a daily or alternate-day schedule, counted in and out every time."],
  ["Hospitals & clinics", "Separate handling for soiled linen, hygienic processing and batch records you can show in audits."],
  ["Salons & spas", "Towels, robes and capes washed, sanitised and returned folded, with weekly pickups."],
  ["Offices & hostels", "Uniforms and bedding on a contract rate card with one monthly GST invoice."],
];

export default function Business() {
  return (
    <>
      <PageHero title="Laundry for businesses that never stop." lead="Linen contracts for hotels, hospitals, salons and offices, with tracking on every batch." crumbs={[["Home", "/"], ["For business", "/business/"]]} />
      <section className="sec">
        <div className="wrap">
          <div className="grid g4">{segs.map(([t, d]) => <div key={t} className="card"><h3>{t}</h3><p className="muted">{d}</p></div>)}</div>
        </div>
      </section>
      <section className="sec ink">
        <div className="wrap grid g2" style={{ gap: 48 }}>
          <div>
            <span className="kicker">What you get</span>
            <h2>Every sheet counted, both ways.</h2>
          </div>
          <ul style={{ fontSize: 18, display: "grid", gap: 12, paddingLeft: 20 }}>
            <li>Batch in and batch out counts, with shortages flagged the same day</li>
            <li>Par levels per item so you always know what's in circulation</li>
            <li>Fixed pickup schedule and a dedicated rider</li>
            <li>Your own B2B rate card and a monthly GST invoice with your GSTIN</li>
            <li>Stain rework and damage reports with photos</li>
          </ul>
        </div>
      </section>
      <section className="sec">
        <div className="wrap cta-band">
          <h2 style={{ margin: 0 }}>Get a business quote in a day.</h2>
          <div className="row"><a className="btn" href={waLink("Hi! I'd like a quote for business laundry / linen service.")} target="_blank" rel="noopener">Ask on WhatsApp</a><a className="btn ghost" href="/contact/">Contact us</a></div>
        </div>
      </section>
    </>
  );
}
