import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { JsonLd } from "@/components/JsonLd";
import { faqLd, faqs } from "@/lib/seo";

export const metadata: Metadata = { title: "Laundry FAQs", description: "Answers on pickup, turnaround, prices, payment, garment tagging and business laundry.", alternates: { canonical: "/faq/" } };

export default function Faq() {
  return (
    <>
      <JsonLd data={faqLd(faqs)} />
      <PageHero title="Questions, answered." crumbs={[["Home", "/"], ["FAQs", "/faq/"]]} />
      <section className="sec"><div className="wrap faq" style={{ maxWidth: 900 }}>
        {faqs.map((f) => <details key={f.q} open><summary>{f.q}</summary><p>{f.a}</p></details>)}
      </div></section>
    </>
  );
}
