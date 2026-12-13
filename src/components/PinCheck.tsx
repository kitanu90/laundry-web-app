"use client";
import { useState } from "react";
import { areas, servicePincodes } from "@/lib/catalog";

export function PinCheck() {
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState("");
  const check = (e: React.FormEvent) => {
    e.preventDefault();
    const p = pin.trim();
    if (!/^\d{6}$/.test(p)) return setMsg("Please enter a 6 digit pincode.");
    const area = areas.find((a) => a.pincodes.includes(p));
    setMsg(servicePincodes.includes(p) ? `Yes! We pick up free in ${area?.name}. Book a slot below.` : "We don't cover this pincode yet. WhatsApp us and we'll try to help.");
  };
  return (
    <form onSubmit={check}>
      <div className="pin-check">
        <label htmlFor="pin" className="sr" style={{ position: "absolute", left: -9999 }}>Your pincode</label>
        <input id="pin" inputMode="numeric" maxLength={6} placeholder="Enter your pincode" value={pin} onChange={(e) => setPin(e.target.value)} />
        <button className="btn light sm" type="submit">Check</button>
      </div>
      <p className="pin-msg" aria-live="polite">{msg}</p>
    </form>
  );
}
