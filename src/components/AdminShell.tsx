"use client";
import { useEffect, useState } from "react";
import { brand } from "@/config/brand";
import { LogoMark } from "./Logo";
import { useDB } from "@/lib/store";
import { useStoreFilter } from "./ui";

const NAV: [string, string, string][] = [
  ["Run the store", "/admin/", "Dashboard"],
  ["", "/admin/pos/", "New order (POS)"],
  ["", "/admin/orders/", "Orders"],
  ["", "/admin/workshop/", "Workshop"],
  ["", "/admin/pickups/", "Pickups & delivery"],
  ["Customers", "/admin/customers/", "Customers (CRM)"],
  ["", "/admin/messages/", "WhatsApp & campaigns"],
  ["", "/admin/linen/", "Business linen"],
  ["Money", "/admin/reports/", "Reports"],
  ["", "/admin/expenses/", "Expenses"],
  ["", "/admin/pricing/", "Services & price lists"],
  ["Setup", "/admin/stores/", "Stores & team"],
  ["", "/admin/settings/", "Settings"],
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const d = useDB();
  const [store, setStore] = useStoreFilter();
  const [path, setPath] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => setPath(location.pathname), []);
  return (
    <>
      <div className="demo-banner no-print">Demo data, saved only in this browser. <a href="/">View website</a> · <a href="/rider/">Rider app</a> · <a href="/account/">Customer app</a></div>
      <div className="mobile-top no-print"><b>{brand.name} admin</b><button onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button></div>
      <div className="app">
        <aside className={`side no-print ${open ? "open" : ""}`}>
          <a href="/admin/" className="logo"><LogoMark size={36} /> {brand.name}</a>
          <label className="small" style={{ color: "#8d8bab", margin: "0 6px" }} htmlFor="sf">Store</label>
          <select id="sf" value={store} onChange={(e) => setStore(e.target.value)} style={{ marginBottom: 8 }}>
            <option value="all">All stores</option>
            {d.stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          {NAV.map(([g, h, l]) => (
            <span key={h} style={{ display: "contents" }}>
              {g && <span className="grp">{g}</span>}
              <a className={`nav ${path === h ? "on" : ""}`} href={h}>{l}</a>
            </span>
          ))}
        </aside>
        <div className="main">{children}</div>
      </div>
    </>
  );
}
