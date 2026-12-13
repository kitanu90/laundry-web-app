import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { TrackOrder } from "@/components/TrackOrder";

export const metadata: Metadata = { title: "Track Your Laundry Order", description: "Follow your laundry order live, from pickup to washing, ironing, quality check and delivery.", alternates: { canonical: "/track/" } };

export default function Track() {
  return (
    <>
      <PageHero title="Where are my clothes?" lead="Enter your order number to follow every step, live." crumbs={[["Home", "/"], ["Track order", "/track/"]]} color="var(--mint)" />
      <section className="sec"><div className="wrap"><TrackOrder /></div></section>
    </>
  );
}
