/**
 * ONE FILE TO REBRAND THE WHOLE SITE AND APP.
 * Swap the placeholder name, logo text, contact details and colours here.
 * Every page, invoice, tag, WhatsApp message and SEO tag reads from this file.
 */
export const brand = {
  // Placeholder brand. Replace with the client's real name when it is final.
  name: "Foam & Fold",
  shortName: "Foam",
  legalName: "Foam & Fold Laundry (placeholder legal name)",
  tagline: "Laundry, done beautifully.",
  description:
    "Premium laundry, dry cleaning and steam ironing in Malad, Mumbai, with free pickup and delivery across Malad, Kandivali and Goregaon.",
  // Logo: a simple generated mark until the real logo arrives.
  // To use an image instead, put it in /public and set logoSrc, e.g. "/logo.svg".
  logoText: "F&F",
  logoSrc: "" as string,

  siteUrl: "https://www.example-laundry.in", // replace with the live domain
  phone: "+91 90000 00000",
  phoneHref: "+919000000000",
  whatsapp: "919000000000", // digits only, used for wa.me links
  email: "hello@example-laundry.in",
  address: {
    street: "Shop 1, Sample Building, S.V. Road",
    locality: "Malad West",
    city: "Mumbai",
    region: "Maharashtra",
    postalCode: "400064",
    country: "IN",
  },
  geo: { lat: 19.1868, lng: 72.8484 },
  hours: "Mon to Sun, 8 AM to 9 PM",
  gstin: "27AAAAA0000A1Z5", // placeholder GSTIN
  sac: "9997", // laundry and dry cleaning services
  gstRate: 18,
  social: { instagram: "https://instagram.com/", facebook: "https://facebook.com/" },

  colors: {
    ink: "#0d0b2e",
    cobalt: "#2b3bff",
    foam: "#f5f3ec",
    marigold: "#ffb31a",
    coral: "#ff5a4e",
    mint: "#5ee6c2",
  },
};

export type Brand = typeof brand;

export const waLink = (text: string) =>
  `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(text)}`;
