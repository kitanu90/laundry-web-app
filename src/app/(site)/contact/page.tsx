import type { Metadata } from "next";
import { brand, waLink } from "@/config/brand";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Contact Us", description: `Call, WhatsApp or visit ${brand.name} in Malad West, Mumbai.`, alternates: { canonical: "/contact/" } };

export default function Contact() {
  const a = brand.address;
  const q = encodeURIComponent(`${a.street}, ${a.locality}, ${a.city}`);
  return (
    <>
      <PageHero title="Say hello." crumbs={[["Home", "/"], ["Contact", "/contact/"]]} />
      <section className="sec"><div className="wrap grid g3">
        <div className="card"><h3>WhatsApp</h3><p className="muted">Fastest way to reach us.</p><a className="btn" href={waLink("Hi!")} target="_blank" rel="noopener">Open chat</a></div>
        <div className="card"><h3>Call</h3><p className="muted">{brand.hours}</p><a className="btn ghost" href={`tel:${brand.phoneHref}`}>{brand.phone}</a></div>
        <div className="card"><h3>Visit</h3><p className="muted">{a.street}, {a.locality}, {a.city} {a.postalCode}</p><a className="btn ghost" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener">Open in Maps</a></div>
      </div></section>
    </>
  );
}
