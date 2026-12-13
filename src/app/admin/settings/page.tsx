"use client";
import { brand } from "@/config/brand";
import { resetDemo } from "@/lib/store";
import { useState } from "react";

export default function Settings() {
  const [sure, setSure] = useState(false);
  const a = brand.address;
  return (
    <>
      <div className="topbar"><h1>Settings</h1></div>
      <div className="grid g2">
        <div className="panel">
          <h2>Business details</h2>
          <table style={{ fontSize: 14 }}><tbody>
            {[["Name", brand.name], ["Legal name", brand.legalName], ["GSTIN", brand.gstin], ["SAC code", brand.sac], ["GST rate", `${brand.gstRate}% (CGST + SGST)`], ["Phone", brand.phone], ["WhatsApp", brand.whatsapp], ["Email", brand.email], ["Address", `${a.street}, ${a.locality}, ${a.city} ${a.postalCode}`], ["Hours", brand.hours], ["Website", brand.siteUrl]].map(([k, v]) => <tr key={k}><td className="muted">{k}</td><td>{v}</td></tr>)}
          </tbody></table>
          <p className="small muted" style={{ marginTop: 12 }}>These come from src/config/brand.ts. Change the name, logo and details there and the website, invoices, tags and messages all update.</p>
        </div>
        <div className="panel">
          <h2>Demo data</h2>
          <p className="small">Everything in this preview is sample data saved in your browser. Resetting brings back the original sample orders and customers.</p>
          {!sure ? <button className="btn ghost" onClick={() => setSure(true)}>Reset demo data</button> : <div className="row"><button className="btn danger" onClick={() => { resetDemo(); setSure(false); }}>Yes, reset</button><button className="btn ghost" onClick={() => setSure(false)}>Cancel</button></div>}
          <h2 style={{ marginTop: 24 }}>Integrations to connect for launch</h2>
          <ul className="small" style={{ paddingLeft: 18 }}>
            <li>WhatsApp Business API (automatic messages)</li>
            <li>Payment gateway (Razorpay / PhonePe) for online payments and UPI links</li>
            <li>Cloud database and staff logins</li>
            <li>Thermal tag and receipt printer</li>
            <li>Google Analytics 4 and Search Console</li>
          </ul>
        </div>
      </div>
    </>
  );
}
