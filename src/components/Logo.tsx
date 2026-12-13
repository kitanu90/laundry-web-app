import { brand } from "@/config/brand";

/** Placeholder logo: a bubble mark with the brand initials. Set brand.logoSrc to use a real file. */
export function LogoMark({ size = 42 }: { size?: number }) {
  if (brand.logoSrc) return <img src={brand.logoSrc} alt="" width={size} height={size} className="logo-mark" />;
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="var(--cobalt)" />
      <circle cx="24" cy="24" r="15" fill="none" stroke="var(--foam)" strokeWidth="3" strokeDasharray="70 25" />
      <circle cx="35" cy="12" r="6" fill="var(--marigold)" stroke="var(--ink)" strokeWidth="1.5" />
      <text x="24" y="28.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--foam)" fontFamily="var(--display)">
        {brand.logoText}
      </text>
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="/" className="logo" style={{ color: light ? "var(--foam)" : "var(--ink)" }} aria-label={`${brand.name} home`}>
      <LogoMark />
      <span>{brand.name}</span>
    </a>
  );
}
