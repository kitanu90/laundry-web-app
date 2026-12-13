import type { Metadata } from "next";
import { baseRates, garments, services } from "@/lib/catalog";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Laundry & Dry Cleaning Prices in Malad",
  description: "Clear laundry prices: wash and fold from ₹79/kg, shirts from ₹39, dry cleaning from ₹99. Free pickup and delivery in Malad, Kandivali and Goregaon.",
  alternates: { canonical: "/pricing/" },
};

export default function Pricing() {
  const cols = services.map((s) => s.slug).filter((sl) => garments.some((g) => baseRates[g.id]?.[sl]));
  const name = (sl: string) => services.find((s) => s.slug === sl)!.name;
  return (
    <>
      <PageHero title="Honest prices. No surprises." lead="What you see is what you pay, plus 18% GST. Express (half the time) is 50% extra." crumbs={[["Home", "/"], ["Prices", "/pricing/"]]} color="var(--marigold)" />
      <section className="sec">
        <div className="wrap">
          <div className="card scroll">
            <table className="ptable">
              <thead>
                <tr><th>Item</th>{cols.map((c) => <th key={c} className="num">{name(c)}</th>)}</tr>
              </thead>
              <tbody>
                {garments.map((g) => (
                  <tr key={g.id}>
                    <td>{g.name}</td>
                    {cols.map((c) => <td key={c} className="num">{baseRates[g.id]?.[c] ? `₹${baseRates[g.id][c]}` : "–"}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid g3" style={{ marginTop: 32 }}>
            <div className="card"><h3>Free pickup</h3><p className="muted">On orders above ₹399 in Malad, Kandivali and Goregaon. ₹49 below that.</p></div>
            <div className="card"><h3>Express</h3><p className="muted">Need it sooner? Express halves the turnaround for 50% extra.</p></div>
            <div className="card"><h3>Business rates</h3><p className="muted">Hotels, hospitals, salons and offices get a separate rate card. <a href="/business/">See business plans</a>.</p></div>
          </div>
          <div className="row" style={{ marginTop: 32 }}><a className="btn gold" href="/book/">Book a free pickup</a></div>
        </div>
      </section>
    </>
  );
}
