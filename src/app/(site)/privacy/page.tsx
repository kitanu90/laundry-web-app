import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Privacy and Terms", alternates: { canonical: "/privacy/" } };

export default function Privacy() {
  return (
    <>
      <PageHero title="Privacy and terms." crumbs={[["Home", "/"], ["Privacy", "/privacy/"]]} />
      <section className="sec"><div className="wrap" style={{ maxWidth: 820 }}>
        <p className="notice">Placeholder. Final privacy policy and terms of service to be written and approved by {brand.name} before launch.</p>
        <h3>What we collect</h3><p>Your name, phone number, address and order details, used only to collect, clean and deliver your clothes and send you order updates.</p>
        <h3>Liability for garments</h3><p>Terms on damage, colour bleeding and unclaimed garments to be added.</p>
      </div></section>
    </>
  );
}
