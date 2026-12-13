"use client";
import { useEffect, useState } from "react";
import { statusLabel, type OrderStatus } from "@/lib/store";

export function StatusBadge({ s }: { s: OrderStatus }) {
  const cls = s === "ready" ? "ready" : s === "delivered" ? "done" : s === "cancelled" ? "bad" : s === "pickup_requested" ? "warn" : "";
  return <span className={`badge ${cls}`}>{statusLabel[s]}</span>;
}

export function Stat({ label, value, hl, sub }: { label: string; value: string | number; hl?: boolean; sub?: string }) {
  return (
    <div className={`stat ${hl ? "hl" : ""}`}>
      <span className="muted small">{label}</span>
      <b>{value}</b>
      {sub && <span className="small muted">{sub}</span>}
    </div>
  );
}

/** Read ?key= from the URL after mount (works with static export). */
export function useQuery(key: string) {
  const [v, setV] = useState<string | null>(null);
  useEffect(() => setV(new URLSearchParams(location.search).get(key)), [key]);
  return v;
}

/** Selected store for multi-store views, remembered in this browser. */
export function useStoreFilter(): [string, (s: string) => void] {
  const [s, setS] = useState("all");
  useEffect(() => {
    try { setS(localStorage.getItem("store-filter") || "all"); } catch {}
    const h = () => { try { setS(localStorage.getItem("store-filter") || "all"); } catch {} };
    window.addEventListener("store-filter", h);
    return () => window.removeEventListener("store-filter", h);
  }, []);
  return [s, (v: string) => { try { localStorage.setItem("store-filter", v); } catch {} setS(v); window.dispatchEvent(new Event("store-filter")); }];
}

export function copy(text: string) {
  try { navigator.clipboard.writeText(text); } catch {}
}

export function toCSV(rows: (string | number)[][]) {
  return rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(",")).join("\n");
}
