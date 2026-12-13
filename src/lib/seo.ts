import { brand } from "@/config/brand";
import { areas, services } from "@/lib/catalog";

export const localBusiness = (areaName?: string) => ({
  "@context": "https://schema.org",
  "@type": "DryCleaningOrLaundry",
  "@id": `${brand.siteUrl}/#business`,
  name: brand.name,
  description: brand.description,
  url: brand.siteUrl,
  telephone: brand.phone,
  email: brand.email,
  priceRange: "₹₹",
  address: {
    "@type": "PostalAddress",
    streetAddress: brand.address.street,
    addressLocality: `${brand.address.locality}, ${brand.address.city}`,
    addressRegion: brand.address.region,
    postalCode: brand.address.postalCode,
    addressCountry: brand.address.country,
  },
  geo: { "@type": "GeoCoordinates", latitude: brand.geo.lat, longitude: brand.geo.lng },
  openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"], opens: "08:00", closes: "21:00" }],
  areaServed: (areaName ? [areaName] : areas.map((a) => a.name)).map((n) => ({ "@type": "Place", name: `${n}, Mumbai` })),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Laundry services",
    itemListElement: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.name, url: `${brand.siteUrl}/services/${s.slug}/` },
      priceSpecification: { "@type": "UnitPriceSpecification", price: s.from, priceCurrency: "INR", unitText: s.unit },
    })),
  },
});

export const faqLd = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const crumbsLd = (items: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: brand.siteUrl + path })),
});

export const faqs = [
  { q: "Is pickup and delivery really free?", a: "Yes. Pickup and delivery are free across Malad, Kandivali and Goregaon on orders above ₹399. Below that we charge a small ₹49 delivery fee." },
  { q: "How fast will I get my clothes back?", a: "Wash & Fold takes 24 to 48 hours, dry cleaning 3 to 4 days and steam ironing can be same day. Express service halves the time for 50% extra." },
  { q: "How do I know my clothes won't get lost?", a: "Every garment gets its own printed tag with your order number when we receive it, and is scanned at each stage. You can follow your order live on our Track order page." },
  { q: "How do I pay?", a: "Pay by UPI, card or cash when we deliver, or online from your account. You get a GST invoice on WhatsApp for every order." },
  { q: "Do you clean silk sarees, lehengas and suits?", a: "Yes. Delicate and ethnic wear is dry cleaned by hand-finishing specialists, with a stain inspection before we start." },
  { q: "Do you work with hotels, hospitals and offices?", a: "Yes. We run linen and uniform contracts with separate B2B pricing, batch tracking and monthly GST invoices. See our For business page." },
];
