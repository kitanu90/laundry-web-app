"use client";
/**
 * Demo data layer. Everything is kept in the browser (localStorage) so the
 * preview works with no server. All reads and writes go through this file, so
 * it can later be swapped for a real backend (e.g. Postgres/Supabase) without
 * touching the screens.
 */
import { useSyncExternalStore } from "react";
import { brand } from "@/config/brand";
import { baseRates, garments, services } from "@/lib/catalog";

export const garmentName = (id: string) => garments.find((g) => g.id === id)?.name || id;
export const serviceName = (slug: string) => services.find((s) => s.slug === slug)?.name || slug;

export type OrderStatus =
  | "pickup_requested"
  | "picked_up"
  | "received"
  | "washing"
  | "drying"
  | "ironing"
  | "quality_check"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export const STATUS_FLOW: OrderStatus[] = [
  "pickup_requested",
  "picked_up",
  "received",
  "washing",
  "drying",
  "ironing",
  "quality_check",
  "ready",
  "out_for_delivery",
  "delivered",
];
export const WORKSHOP_STAGES: OrderStatus[] = ["received", "washing", "drying", "ironing", "quality_check", "ready"];

export const statusLabel: Record<OrderStatus, string> = {
  pickup_requested: "Pickup requested",
  picked_up: "Picked up",
  received: "Received at store",
  washing: "Washing",
  drying: "Drying",
  ironing: "Ironing",
  quality_check: "Quality check",
  ready: "Ready",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export type PayMode = "cash" | "upi" | "card" | "online" | "wallet";
export type Payment = { id: string; orderId: string; amount: number; mode: PayMode; at: string; by: string };

export type OrderItem = {
  id: string;
  garmentId: string;
  garment: string;
  serviceSlug: string;
  service: string;
  qty: number;
  rate: number;
  note?: string;
  tag: string; // unique tag code printed on the garment
};

export type Order = {
  id: string; // e.g. FF-1001
  customerId: string;
  storeId: string;
  source: "walk_in" | "pickup" | "online" | "b2b";
  items: OrderItem[];
  discount: number; // flat INR
  express: boolean;
  status: OrderStatus;
  createdAt: string;
  dueAt: string;
  pickupSlot?: string;
  pickupDate?: string;
  address?: string;
  riderId?: string;
  riderAccepted?: boolean;
  deliveryRiderId?: string;
  notes?: string;
  history: { status: OrderStatus; at: string }[];
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  area: string;
  pincode: string;
  type: "b2c" | "b2b";
  priceListId: string;
  gstin?: string;
  tags: string[];
  createdAt: string;
  wallet: number;
  points: number;
};

export type Rider = { id: string; name: string; phone: string; storeId: string; active: boolean };
export type Store = { id: string; name: string; area: string; address: string; manager: string; isFranchise: boolean };
export type Expense = { id: string; storeId: string; category: string; amount: number; note: string; at: string; by: string };
export type PriceList = {
  id: string;
  name: string;
  kind: "b2c" | "b2b" | "region";
  // rate per garment per service, "garmentId|serviceSlug" -> INR
  rates: Record<string, number>;
  multiplier: number; // applied when a rate is missing
};
export type Message = {
  id: string;
  to: string;
  customerId?: string;
  channel: "whatsapp" | "sms";
  template: string;
  text: string;
  at: string;
  orderId?: string;
};
export type Campaign = {
  id: string;
  name: string;
  segment: "all" | "inactive_30" | "high_value" | "b2b" | "new";
  text: string;
  sentAt?: string;
  sentTo?: number;
};
export type LinenClient = {
  id: string;
  name: string;
  kind: "hotel" | "hospital" | "hostel" | "salon";
  contact: string;
  par: Record<string, number>; // item -> par level
};
export type LinenBatch = {
  id: string;
  clientId: string;
  direction: "in" | "out";
  items: Record<string, number>;
  at: string;
  note?: string;
};

export type DB = {
  version: number;
  stores: Store[];
  customers: Customer[];
  orders: Order[];
  payments: Payment[];
  riders: Rider[];
  expenses: Expense[];
  priceLists: PriceList[];
  messages: Message[];
  campaigns: Campaign[];
  linenClients: LinenClient[];
  linenBatches: LinenBatch[];
  templates: Record<string, string>;
  seq: number;
};

/* ---------- base rate card ---------- */
const BASE = baseRates;
const flatRates = () => {
  const r: Record<string, number> = {};
  for (const g in BASE) for (const s in BASE[g]) r[`${g}|${s}`] = BASE[g][s];
  return r;
};
const scaled = (m: number) => {
  const r = flatRates();
  for (const k in r) r[k] = Math.round(r[k] * m);
  return r;
};

export const availableServices = (garmentId: string) => Object.keys(BASE[garmentId] || {});

/* ---------- seed ---------- */
const NAMES = [
  ["Aarav Mehta", "Malad"], ["Priya Shah", "Malad"], ["Rohan Iyer", "Kandivali"], ["Sneha Kulkarni", "Goregaon"],
  ["Zoya Khan", "Malad"], ["Kabir Desai", "Kandivali"], ["Ananya Rao", "Goregaon"], ["Vikram Patil", "Malad"],
  ["Meera Joshi", "Kandivali"], ["Arjun Nair", "Malad"], ["Isha Kapoor", "Goregaon"], ["Dev Malhotra", "Malad"],
];
const PIN: Record<string, string> = { Malad: "400064", Kandivali: "400067", Goregaon: "400063" };

function seed(): DB {
  const now = Date.now();
  const day = 86400000;
  const iso = (t: number) => new Date(t).toISOString();
  const stores: Store[] = [
    { id: "st1", name: `${brand.shortName} Malad West`, area: "Malad", address: "S.V. Road, Malad West", manager: "Store manager", isFranchise: false },
    { id: "st2", name: `${brand.shortName} Kandivali East`, area: "Kandivali", address: "Thakur Village, Kandivali East", manager: "Franchise partner", isFranchise: true },
  ];
  const priceLists: PriceList[] = [
    { id: "pl-std", name: "Standard (B2C)", kind: "b2c", rates: flatRates(), multiplier: 1 },
    { id: "pl-b2b", name: "Corporate & B2B", kind: "b2b", rates: scaled(0.85), multiplier: 0.85 },
    { id: "pl-prem", name: "Premium areas", kind: "region", rates: scaled(1.1), multiplier: 1.1 },
  ];
  const customers: Customer[] = NAMES.map(([name, area], i) => ({
    id: `c${i + 1}`,
    name,
    phone: `98${String(20000000 + i * 1234567).slice(0, 8)}`,
    email: `${name.split(" ")[0].toLowerCase()}@example.com`,
    address: `Flat ${101 + i * 7}, Sample Residency, ${area}`,
    area,
    pincode: PIN[area],
    type: i === 11 ? "b2b" : "b2c",
    priceListId: i === 11 ? "pl-b2b" : "pl-std",
    gstin: i === 11 ? "27BBBBB1111B1Z2" : undefined,
    tags: i % 4 === 0 ? ["VIP"] : i % 3 === 0 ? ["Dry clean regular"] : [],
    createdAt: iso(now - (60 - i * 4) * day),
    wallet: i % 5 === 0 ? 200 : 0,
    points: (i * 37) % 300,
  }));
  const riders: Rider[] = [
    { id: "r1", name: "Suresh", phone: "9812300001", storeId: "st1", active: true },
    { id: "r2", name: "Imran", phone: "9812300002", storeId: "st1", active: true },
    { id: "r3", name: "Ganesh", phone: "9812300003", storeId: "st2", active: true },
  ];
  const orders: Order[] = [];
  const payments: Payment[] = [];
  const combos: [string, string, number][] = [
    ["shirt", "wash-and-iron", 5], ["trouser", "wash-and-iron", 3], ["saree-silk", "dry-cleaning", 1],
    ["suit2", "dry-cleaning", 1], ["kg", "wash-and-fold", 4], ["bedsheet", "wash-and-fold", 2],
    ["kurta", "steam-ironing", 6], ["sneakers", "shoe-and-bag-care", 1], ["blazer", "dry-cleaning", 1],
  ];
  const statuses: OrderStatus[] = [
    "delivered", "delivered", "delivered", "delivered", "delivered", "delivered", "delivered", "delivered",
    "delivered", "delivered", "ready", "quality_check", "ironing", "washing", "received", "picked_up",
    "pickup_requested", "pickup_requested", "out_for_delivery", "drying", "delivered", "delivered",
  ];
  let seq = 1000;
  statuses.forEach((status, i) => {
    seq++;
    const c = customers[i % customers.length];
    const created = now - (statuses.length - i) * 1.6 * day;
    const n = 1 + (i % 3);
    const items: OrderItem[] = Array.from({ length: n }, (_, k) => {
      const [g, s, q] = combos[(i + k * 2) % combos.length];
      return {
        id: `${seq}-${k}`,
        garmentId: g,
        garment: garmentName(g),
        serviceSlug: s,
        service: serviceName(s),
        qty: q,
        rate: BASE[g][s],
        tag: `${seq}-${k + 1}`,
      };
    });
    const idx = STATUS_FLOW.indexOf(status);
    const history = STATUS_FLOW.slice(0, idx + 1)
      .filter((st) => !(i % 2 === 0 && (st === "pickup_requested" || st === "picked_up") && idx > 1))
      .map((st, j) => ({ status: st, at: iso(created + j * 0.3 * day) }));
    const o: Order = {
      id: `FF-${seq}`,
      customerId: c.id,
      storeId: i % 4 === 3 ? "st2" : "st1",
      source: i % 2 === 0 ? "walk_in" : "pickup",
      items,
      discount: i % 5 === 0 ? 50 : 0,
      express: i % 7 === 0,
      status,
      createdAt: iso(created),
      dueAt: iso(created + 2 * day),
      pickupDate: i % 2 ? iso(created).slice(0, 10) : undefined,
      pickupSlot: i % 2 ? "10 AM to 12 PM" : undefined,
      address: c.address,
      riderId: i % 2 ? (i % 4 === 3 ? "r3" : i % 3 ? "r1" : "r2") : undefined,
      riderAccepted: status !== "pickup_requested" ? true : undefined,
      history,
    };
    if (status === "pickup_requested" && i === 17) o.riderId = undefined;
    orders.push(o);
    if (status === "delivered" || i % 3 === 0) {
      const t = orderTotals(o).total;
      payments.push({ id: `p${seq}`, orderId: o.id, amount: status === "delivered" ? t : Math.round(t / 2), mode: (["upi", "cash", "card", "upi"] as PayMode[])[i % 4], at: iso(created + day), by: "Counter" });
    }
  });
  const cats = ["Rent", "Electricity", "Detergent & chemicals", "Salaries", "Fuel", "Packaging", "Repairs"];
  const expenses: Expense[] = Array.from({ length: 14 }, (_, i) => ({
    id: `e${i}`,
    storeId: i % 3 === 0 ? "st2" : "st1",
    category: cats[i % cats.length],
    amount: [4500, 820, 360, 5200, 180, 95, 240][i % 7] / (i > 6 ? 2 : 1),
    note: "",
    at: iso(now - i * 4 * day),
    by: "Owner",
  }));
  return {
    version: 1,
    stores,
    customers,
    orders,
    payments,
    riders,
    expenses,
    priceLists,
    messages: [],
    campaigns: [
      { id: "cm1", name: "Monsoon blanket care", segment: "all", text: `Hi {name}, monsoon is here. Get blankets and curtains deep cleaned at ${brand.name} with free pickup. Reply YES to book.` },
      { id: "cm2", name: "We miss you", segment: "inactive_30", text: `Hi {name}, it has been a while! Here is 15% off your next order at ${brand.name}. Book a pickup on WhatsApp.` },
    ],
    linenClients: [
      { id: "l1", name: "Sample Boutique Hotel, Malad", kind: "hotel", contact: "Housekeeping head", par: { "Bedsheet": 120, "Pillow cover": 160, "Bath towel": 140, "Hand towel": 140 } },
      { id: "l2", name: "Sample Nursing Home, Goregaon", kind: "hospital", contact: "Linen in-charge", par: { "Patient gown": 80, "Bedsheet": 100, "OT drape": 40 } },
    ],
    linenBatches: [
      { id: "lb1", clientId: "l1", direction: "in", items: { "Bedsheet": 60, "Pillow cover": 80, "Bath towel": 70 }, at: iso(now - 2 * day) },
      { id: "lb2", clientId: "l1", direction: "out", items: { "Bedsheet": 58, "Pillow cover": 80, "Bath towel": 69 }, at: iso(now - day), note: "2 sheets held for stain rework, 1 towel missing" },
      { id: "lb3", clientId: "l2", direction: "in", items: { "Patient gown": 40, "Bedsheet": 50 }, at: iso(now - day / 2) },
    ],
    templates: {
      order_received: `Hi {name}, we have received your order {order} at ${brand.name}. {items} items, total ₹{total}. Track it here: {link}`,
      ready: `Hi {name}, your order {order} is ready! Balance due ₹{due}. Reply to book a delivery slot.`,
      out_for_delivery: `Hi {name}, your order {order} is out for delivery with {rider}.`,
      delivered: `Hi {name}, order {order} has been delivered. Thank you for choosing ${brand.name}!`,
      invoice: `Hi {name}, here is your invoice for {order}: total ₹{total}, paid ₹{paid}, due ₹{due}.`,
      pickup_confirmed: `Hi {name}, your pickup is confirmed for {date}, {slot}. Our rider will call before arriving.`,
    },
    seq,
  };
}

/* ---------- persistence + subscription ---------- */
const KEY = "laundry-demo-db-v2";
let db: DB | null = null;
const listeners = new Set<() => void>();

function load(): DB {
  if (db) return db;
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
    db = raw ? (JSON.parse(raw) as DB) : seed();
  } catch {
    db = seed();
  }
  return db!;
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {}
  listeners.forEach((l) => l());
}
export function update(fn: (d: DB) => void) {
  const d = load();
  fn(d);
  db = { ...d };
  save();
}
export function resetDemo() {
  db = seed();
  save();
}
const SERVER_SNAPSHOT = seed();
export function useDB(): DB {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => load(),
    () => SERVER_SNAPSHOT,
  );
}
export const getDB = () => load();

/* ---------- helpers ---------- */
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const fmtDate = (s?: string) =>
  s ? new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
export const fmtDateTime = (s?: string) =>
  s ? new Date(s).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
export const uid = (p = "") => p + Math.random().toString(36).slice(2, 9);

export function orderTotals(o: Order) {
  const subtotal = o.items.reduce((s, i) => s + i.qty * i.rate, 0);
  const express = o.express ? Math.round(subtotal * 0.5) : 0;
  const taxable = Math.max(0, subtotal + express - o.discount);
  const gst = Math.round((taxable * brand.gstRate) / 100);
  const total = taxable + gst;
  return { subtotal, express, taxable, cgst: gst / 2, sgst: gst / 2, gst, total, pieces: o.items.reduce((s, i) => s + i.qty, 0) };
}
export function paidFor(d: DB, orderId: string) {
  return d.payments.filter((p) => p.orderId === orderId).reduce((s, p) => s + p.amount, 0);
}
export function rateFor(d: DB, priceListId: string, garmentId: string, service: string) {
  const pl = d.priceLists.find((p) => p.id === priceListId) || d.priceLists[0];
  const key = `${garmentId}|${service}`;
  if (pl.rates[key] != null) return pl.rates[key];
  const base = BASE[garmentId]?.[service];
  return base ? Math.round(base * pl.multiplier) : 0;
}
export function nextOrderId(d: DB) {
  d.seq += 1;
  return `FF-${d.seq}`;
}

export function fillTemplate(d: DB, key: string, o: Order) {
  const c = d.customers.find((x) => x.id === o.customerId);
  const t = orderTotals(o);
  const paid = paidFor(d, o.id);
  const rider = d.riders.find((r) => r.id === (o.deliveryRiderId || o.riderId));
  return (d.templates[key] || "")
    .replaceAll("{name}", c?.name.split(" ")[0] || "there")
    .replaceAll("{order}", o.id)
    .replaceAll("{items}", String(t.pieces))
    .replaceAll("{total}", String(t.total))
    .replaceAll("{paid}", String(paid))
    .replaceAll("{due}", String(Math.max(0, t.total - paid)))
    .replaceAll("{rider}", rider?.name || "our rider")
    .replaceAll("{date}", o.pickupDate || "")
    .replaceAll("{slot}", o.pickupSlot || "")
    .replaceAll("{link}", `${brand.siteUrl}/track/?id=${o.id}`);
}

/** Logs a WhatsApp message and returns a wa.me link that opens it ready to send. */
export function notify(key: string, o: Order) {
  const d = getDB();
  const c = d.customers.find((x) => x.id === o.customerId);
  const text = fillTemplate(d, key, o);
  update((dd) => {
    dd.messages.unshift({ id: uid("m"), to: c?.phone || "", customerId: c?.id, channel: "whatsapp", template: key, text, at: new Date().toISOString(), orderId: o.id });
  });
  return `https://wa.me/91${c?.phone}?text=${encodeURIComponent(text)}`;
}

export function setStatus(orderId: string, status: OrderStatus) {
  update((d) => {
    const o = d.orders.find((x) => x.id === orderId);
    if (!o) return;
    o.status = status;
    o.history.push({ status, at: new Date().toISOString() });
  });
  const o = getDB().orders.find((x) => x.id === orderId)!;
  const auto: Partial<Record<OrderStatus, string>> = { ready: "ready", out_for_delivery: "out_for_delivery", delivered: "delivered", received: "order_received" };
  if (auto[status]) notify(auto[status]!, o);
}
