import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { BookForm } from "@/components/BookForm";

export const metadata: Metadata = {
  title: "Book a Free Laundry Pickup",
  description: "Book a free laundry and dry cleaning pickup in Malad, Kandivali or Goregaon. Choose a date and time slot, we collect from your door.",
  alternates: { canonical: "/book/" },
};

export default function Book() {
  return (
    <>
      <PageHero title="Book a free pickup." lead="Takes under a minute. We collect from your door, count your clothes and send you the bill on WhatsApp." crumbs={[["Home", "/"], ["Book a pickup", "/book/"]]} color="var(--coral)" />
      <section className="sec"><div className="wrap" style={{ maxWidth: 860 }}><BookForm /></div></section>
    </>
  );
}
