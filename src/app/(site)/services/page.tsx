import type { Metadata } from "next";
import { services } from "@/lib/catalog";
import { PageHero } from "@/components/PageHero";
import { JsonLd } from "@/components/JsonLd";
import { crumbsLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Laundry & Dry Cleaning Services in Malad",
  description: "Wash and fold, wash and iron, dry cleaning, steam ironing, shoe care and curtain cleaning with free pickup in Malad, Kandivali and Goregaon.",
  alternates: { canonical: "/services/" },
};

export default function Services() {
  return (
    <>
      <JsonLd data={crumbsLd([["Home", "/"], ["Services", "/services/"]])} />
      <PageHero title="Everything you wear, cared for." lead="Pick a service to see how we clean it, how long it takes and what it costs." crumbs={[["Home", "/"], ["Services", "/services/"]]} />
      <section className="sec">
        <div className="wrap grid g3">
          {services.map((s) => (
            <a key={s.slug} href={`/services/${s.slug}/`} className="svc">
              <span className="blob" style={{ background: s.color }} />
              <h3>{s.name}</h3>
              <p className="muted">{s.short}</p>
              <span className="small">Ready in {s.turnaround}</span>
              <span className="price">From ₹{s.from} <small>{s.unit}</small></span>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
