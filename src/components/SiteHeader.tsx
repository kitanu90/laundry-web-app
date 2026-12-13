"use client";
import { useState } from "react";
import { Logo } from "./Logo";

const links = [
  ["/services/", "Services"],
  ["/pricing/", "Prices"],
  ["/areas/malad/", "Areas"],
  ["/track/", "Track order"],
  ["/business/", "For business"],
  ["/faq/", "FAQs"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="hdr">
      <div className="wrap">
        <Logo />
        <button className="menu-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
        <nav className={open ? "open" : ""} aria-label="Main">
          {links.map(([h, l]) => (
            <a key={h} href={h} onClick={() => setOpen(false)}>{l}</a>
          ))}
          <a href="/account/" >Sign in</a>
          <a className="btn gold sm" href="/book/">Book free pickup</a>
        </nav>
      </div>
    </header>
  );
}
