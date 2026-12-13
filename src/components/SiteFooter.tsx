import { brand } from "@/config/brand";
import { areas, services } from "@/lib/catalog";
import { Logo } from "./Logo";

export function SiteFooter() {
  const a = brand.address;
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="grid g4">
          <div>
            <Logo light />
            <p className="small" style={{ marginTop: 16, color: "#cfcde6" }}>{brand.description}</p>
          </div>
          <div>
            <h4>Services</h4>
            <ul>{services.map((s) => <li key={s.slug}><a href={`/services/${s.slug}/`}>{s.name}</a></li>)}</ul>
          </div>
          <div>
            <h4>Areas we serve</h4>
            <ul>
              {areas.map((x) => <li key={x.slug}><a href={`/areas/${x.slug}/`}>Laundry in {x.name}</a></li>)}
              <li><a href="/business/">Hotels, hospitals and offices</a></li>
            </ul>
          </div>
          <div>
            <h4>Visit or call</h4>
            <address style={{ fontStyle: "normal", color: "#cfcde6" }} className="small">
              {a.street}, {a.locality}, {a.city} {a.postalCode}<br />
              {brand.hours}<br />
              <a href={`tel:${brand.phoneHref}`}>{brand.phone}</a><br />
              <a href={`mailto:${brand.email}`}>{brand.email}</a>
            </address>
            <ul style={{ marginTop: 12 }}>
              <li><a href="/about/">About us</a></li>
              <li><a href="/contact/">Contact</a></li>
              <li><a href="/privacy/">Privacy and terms</a></li>
              <li><a href="/admin/">Staff login</a></li>
            </ul>
          </div>
        </div>
        <div className="giant" aria-hidden="true">{brand.name}</div>
        <p className="small" style={{ color: "#8d8bab", marginTop: 24 }}>
          © {new Date().getFullYear()} {brand.legalName}. GSTIN {brand.gstin}.
        </p>
      </div>
    </footer>
  );
}
