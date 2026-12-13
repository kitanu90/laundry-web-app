// Services, garments and areas. Shared by the marketing site and the app.

export type Service = {
  slug: string;
  name: string;
  short: string;
  blurb: string;
  turnaround: string;
  from: number; // starting price in INR
  unit: string;
  color: string;
  points: string[];
};

export const services: Service[] = [
  {
    slug: "wash-and-fold",
    name: "Wash & Fold",
    short: "Everyday clothes, washed, dried and folded.",
    blurb:
      "Your daily wear goes into a gentle machine cycle with premium detergent, tumbles dry at the right heat and comes back folded flat, sorted by person if you like.",
    turnaround: "24 to 48 hours",
    from: 79,
    unit: "per kg",
    color: "var(--cobalt)",
    points: ["Colours and whites washed apart", "Fabric softener on request", "Folded and packed in a reusable bag"],
  },
  {
    slug: "wash-and-iron",
    name: "Wash & Iron",
    short: "Washed, then steam pressed and hung.",
    blurb:
      "Everything from Wash & Fold, then each piece is steam pressed by hand and returned on hangers or folded, ready to wear to work.",
    turnaround: "48 hours",
    from: 119,
    unit: "per kg",
    color: "var(--coral)",
    points: ["Hand steam press", "Collars and cuffs pre-treated", "Hanger or folded finish"],
  },
  {
    slug: "dry-cleaning",
    name: "Dry Cleaning",
    short: "Suits, sarees, silks and anything delicate.",
    blurb:
      "Solvent cleaning for fabrics that water would harm. Every garment is inspected, stain treated, cleaned, finished and returned in a breathable cover.",
    turnaround: "3 to 4 days",
    from: 149,
    unit: "per piece",
    color: "var(--marigold)",
    points: ["Stain inspection before cleaning", "Silk, zari and embroidery safe", "Finished and covered"],
  },
  {
    slug: "steam-ironing",
    name: "Steam Ironing",
    short: "Crisp pressing for clean clothes.",
    blurb:
      "Already washed at home? Send it in for a sharp steam press. Perfect for shirts, kurtas and school uniforms.",
    turnaround: "Same day",
    from: 15,
    unit: "per piece",
    color: "var(--mint)",
    points: ["Same day before 11 AM", "Starch on request", "Folded or on hangers"],
  },
  {
    slug: "shoe-and-bag-care",
    name: "Shoe & Bag Care",
    short: "Sneakers, leather and handbags restored.",
    blurb:
      "Deep cleaning for sneakers, leather shoes and handbags, with deodorising and conditioning so they look and feel new again.",
    turnaround: "4 to 5 days",
    from: 399,
    unit: "per pair",
    color: "var(--cobalt)",
    points: ["Sole whitening", "Leather conditioning", "Odour treatment"],
  },
  {
    slug: "home-linen",
    name: "Curtains, Carpets & Sofa",
    short: "Big home pieces, cleaned with care.",
    blurb:
      "Curtains, blankets, carpets and sofa covers collected from home, deep cleaned and returned. We can take down and rehang curtains too.",
    turnaround: "4 to 6 days",
    from: 249,
    unit: "per piece",
    color: "var(--coral)",
    points: ["Take down and rehang", "Dust mite treatment", "Carpet shampoo"],
  },
];

export type Garment = { id: string; name: string; group: string };
export const garments: Garment[] = [
  { id: "shirt", name: "Shirt", group: "Tops" },
  { id: "tshirt", name: "T-shirt", group: "Tops" },
  { id: "kurta", name: "Kurta", group: "Tops" },
  { id: "trouser", name: "Trousers", group: "Bottoms" },
  { id: "jeans", name: "Jeans", group: "Bottoms" },
  { id: "saree", name: "Saree", group: "Ethnic" },
  { id: "saree-silk", name: "Silk saree", group: "Ethnic" },
  { id: "lehenga", name: "Lehenga", group: "Ethnic" },
  { id: "suit2", name: "Suit (2 piece)", group: "Formal" },
  { id: "blazer", name: "Blazer", group: "Formal" },
  { id: "dress", name: "Dress", group: "Formal" },
  { id: "bedsheet", name: "Bedsheet", group: "Home" },
  { id: "blanket", name: "Blanket", group: "Home" },
  { id: "curtain", name: "Curtain panel", group: "Home" },
  { id: "sneakers", name: "Sneakers (pair)", group: "Shoes & bags" },
  { id: "handbag", name: "Handbag", group: "Shoes & bags" },
  { id: "kg", name: "Laundry by weight (kg)", group: "By weight" },
];

export type Area = { slug: string; name: string; pincodes: string[]; landmarks: string[]; intro: string };
export const areas: Area[] = [
  {
    slug: "malad",
    name: "Malad",
    pincodes: ["400064", "400095", "400097"],
    landmarks: ["Inorbit Mall", "Malad Station", "Mindspace", "Evershine Nagar", "Marve Road"],
    intro:
      "Our home store is in Malad West, so pickups here are the fastest we do. Book before noon and we can usually collect the same day.",
  },
  {
    slug: "kandivali",
    name: "Kandivali",
    pincodes: ["400067", "400101"],
    landmarks: ["Thakur Village", "Mahavir Nagar", "Charkop", "Kandivali Station", "Poisar"],
    intro:
      "From Thakur Village to Charkop, our riders cover Kandivali East and West every day with free pickup and delivery.",
  },
  {
    slug: "goregaon",
    name: "Goregaon",
    pincodes: ["400062", "400063", "400104"],
    landmarks: ["Oberoi Mall", "Film City Road", "Bangur Nagar", "Aarey Road", "Goregaon Station"],
    intro:
      "Goregaon East and West are a short ride from our Malad store, so we can collect, clean and return within the same timelines.",
  },
];

export const servicePincodes = areas.flatMap((a) => a.pincodes);

export const slots = ["8 AM to 10 AM", "10 AM to 12 PM", "12 PM to 2 PM", "4 PM to 6 PM", "6 PM to 8 PM"];

/** Standard rate card (INR). The app's price lists start from this. */
export const baseRates: Record<string, Record<string, number>> = {
  // garmentId: { serviceSlug: rate }
  shirt: { "wash-and-iron": 39, "dry-cleaning": 99, "steam-ironing": 15 },
  tshirt: { "wash-and-iron": 35, "dry-cleaning": 89, "steam-ironing": 12 },
  kurta: { "wash-and-iron": 45, "dry-cleaning": 129, "steam-ironing": 20 },
  trouser: { "wash-and-iron": 39, "dry-cleaning": 109, "steam-ironing": 15 },
  jeans: { "wash-and-iron": 49, "dry-cleaning": 119, "steam-ironing": 20 },
  saree: { "wash-and-iron": 99, "dry-cleaning": 249, "steam-ironing": 59 },
  "saree-silk": { "dry-cleaning": 349, "steam-ironing": 79 },
  lehenga: { "dry-cleaning": 799 },
  suit2: { "dry-cleaning": 449, "steam-ironing": 79 },
  blazer: { "dry-cleaning": 299, "steam-ironing": 59 },
  dress: { "wash-and-iron": 79, "dry-cleaning": 199, "steam-ironing": 39 },
  bedsheet: { "wash-and-fold": 69, "wash-and-iron": 89 },
  blanket: { "wash-and-fold": 299, "dry-cleaning": 449 },
  curtain: { "home-linen": 249 },
  sneakers: { "shoe-and-bag-care": 499 },
  handbag: { "shoe-and-bag-care": 799 },
  kg: { "wash-and-fold": 79, "wash-and-iron": 119 },
};

