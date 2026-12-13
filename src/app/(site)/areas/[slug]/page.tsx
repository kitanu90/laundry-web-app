import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand, waLink } from "@/config/brand";
import { areas, services } from "@/lib/catalog";
import { PageHero } from "@/components/PageHero";
import { JsonLd } from "@/components/JsonLd";
import { crumbsLd, localBusiness } from "@/lib/seo";

export const dynamicParams = false;
export function generateStaticParams() {
  return areas.map((a) => ({ slug: a.slug }));
}
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const a = areas.find((x) => x.slug === slug)!;
  return {
    title: `Laundry & Dry Cleaning in ${a.name}, Mumbai | Free Pickup`,
    description: `Laundry service in ${a.name} with free pickup and delivery. Wash and fold, dry cleaning and ironing near ${a.landmarks.slice(0, 3).join(", ")}. Book in a minute.`,
    alternates: { canonical: `/areas/${a.slug}/` },
  };
}

export default async function AreaPage({ params }: P) {
  const { slug } = await params;
  const a = areas.find((x) => x.slug === slug);
  if (!a) notFound();
  return (
    <>
      <JsonLd data={localBusiness(a.name)} />
      <JsonLd data={crumbsLd([["Home", "/"], [`Laundry in ${a.name}`, `/areas/${a.slug}/`]])} />
      <PageHero title={`Laundry in ${a.name}, picked up free.`} lead={a.intro} crumbs={[["Home", "/"], [`Laundry in ${a.name}`, `/areas/${a.slug}/`]]} />
      <section className="sec">
        <div className="wrap grid g2" style={{ gap: 48 }}>
          <div>
            <h2 style={{ fontSize: "clamp(28px,3.4vw,44px)" }}>Where in {a.name} we collect</h2>
            <p className="muted">Pincodes we cover:</p>
            <div className="chips" style={{ marginBottom: 20 }}>{a.pincodes.map((p) => <span key={p} className="chip">{p}</span>)}</div>
            <p className="muted">Including homes and offices near:</p>
            <div className="chips">{a.landmarks.map((l) => <span key={l} className="chip">{l}</span>)}</div>
            <div className="row" style={{ marginTop: 28 }}>
              <a className="btn gold" href={`/book/?area=${a.slug}`}>Book a pickup in {a.name}</a>
              <a className="btn ghost" href={waLink(`Hi! I'm in ${a.name} and want to book a pickup.`)} target="_blank" rel="noopener">WhatsApp us</a>
            </div>
          </div>
          <div className="card" style={{ border: "2px solid var(--ink)" }}>
            <h3>Services in {a.name}</h3>
            <table>
              <tbody>
                {services.map((s) => (
                  <tr key={s.slug}><td><a href={`/services/${s.slug}/`}>{s.name}</a></td><td className="num">from ₹{s.from} {s.unit}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="small muted" style={{ marginTop: 16 }}>Store: {brand.address.street}, {brand.address.locality}. {brand.hours}.</p>
          </div>
        </div>
      </section>
      <section className="sec white">
        <div className="wrap">
          <h2 style={{ fontSize: "clamp(28px,3.4vw,44px)" }}>Other areas</h2>
          <div className="row">{areas.filter((x) => x.slug !== a.slug).map((x) => <a key={x.slug} className="btn ghost" href={`/areas/${x.slug}/`}>Laundry in {x.name}</a>)}</div>
        </div>
      </section>
    </>
  );
}
