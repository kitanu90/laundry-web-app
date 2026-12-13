import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand, waLink } from "@/config/brand";
import { areas, services } from "@/lib/catalog";
import { PageHero } from "@/components/PageHero";
import { JsonLd } from "@/components/JsonLd";
import { crumbsLd } from "@/lib/seo";

export const dynamicParams = false;
export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug)!;
  return {
    title: `${s.name} in Malad, Mumbai | From ₹${s.from}`,
    description: `${s.short} ${s.name} from ₹${s.from} ${s.unit}, ready in ${s.turnaround}. Free pickup in Malad, Kandivali and Goregaon.`,
    alternates: { canonical: `/services/${s.slug}/` },
  };
}

export default async function ServicePage({ params }: P) {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) notFound();
  const others = services.filter((x) => x.slug !== s.slug).slice(0, 3);
  return (
    <>
      <JsonLd data={crumbsLd([["Home", "/"], ["Services", "/services/"], [s.name, `/services/${s.slug}/`]])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.name,
          description: s.blurb,
          provider: { "@id": `${brand.siteUrl}/#business` },
          areaServed: areas.map((a) => `${a.name}, Mumbai`),
          offers: { "@type": "Offer", price: s.from, priceCurrency: "INR" },
        }}
      />
      <PageHero title={s.name} lead={s.short} color={s.color} crumbs={[["Home", "/"], ["Services", "/services/"], [s.name, `/services/${s.slug}/`]]} />
      <section className="sec">
        <div className="wrap grid g2" style={{ gap: 48 }}>
          <div>
            <h2 style={{ fontSize: "clamp(28px,3.4vw,44px)" }}>How we do it</h2>
            <p className="lead">{s.blurb}</p>
            <ul style={{ paddingLeft: 20, fontSize: 17 }}>{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <div className="row" style={{ marginTop: 24 }}>
              <a className="btn gold" href={`/book/?service=${s.slug}`}>Book {s.name.toLowerCase()}</a>
              <a className="btn ghost" href={waLink(`Hi! I'd like to book ${s.name}.`)} target="_blank" rel="noopener">Ask on WhatsApp</a>
            </div>
          </div>
          <div className="card" style={{ border: "2px solid var(--ink)" }}>
            <div className="big-stats" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div><b>₹{s.from}</b>{s.unit}</div>
              <div><b style={{ fontSize: "clamp(24px,3vw,36px)" }}>{s.turnaround}</b>turnaround</div>
            </div>
            <p className="muted small" style={{ marginTop: 20 }}>Free pickup and delivery in {areas.map((a) => a.name).join(", ")} on orders above ₹399. Prices include tagging and packing. GST extra.</p>
            <a href="/pricing/">See the full price list</a>
          </div>
        </div>
      </section>
      <section className="sec white">
        <div className="wrap">
          <h2 style={{ fontSize: "clamp(28px,3.4vw,44px)" }}>You might also need</h2>
          <div className="grid g3">
            {others.map((o) => (
              <a key={o.slug} href={`/services/${o.slug}/`} className="svc" style={{ minHeight: 200 }}>
                <span className="blob" style={{ background: o.color }} />
                <h3>{o.name}</h3>
                <p className="muted">{o.short}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
