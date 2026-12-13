import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "About Us", description: `${brand.name} is a modern laundry and dry cleaning studio in Malad West, Mumbai.`, alternates: { canonical: "/about/" } };

export default function About() {
  return (
    <>
      <PageHero title="A laundry that cares how you look." crumbs={[["Home", "/"], ["About", "/about/"]]} />
      <section className="sec"><div className="wrap" style={{ maxWidth: 820 }}>
        <p className="lead">{brand.name} started in Malad West with a simple idea: laundry should be easy to book, careful with your clothes and honest about price.</p>
        <p>We treat every garment by its fabric, tag every piece so nothing goes missing, and keep you posted on WhatsApp from pickup to delivery. Our riders cover Malad, Kandivali and Goregaon every day.</p>
        <p className="notice">Placeholder copy. Replace with the owner's real story, team photos and store pictures.</p>
      </div></section>
    </>
  );
}
