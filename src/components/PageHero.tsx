export function PageHero({ title, lead, crumbs, color = "var(--cobalt)" }: { title: string; lead?: string; crumbs?: [string, string][]; color?: string }) {
  return (
    <section className="phero">
      <span className="orb" style={{ width: 320, height: 320, right: -80, top: -90, background: color }} aria-hidden="true" />
      <span className="orb" style={{ width: 90, height: 90, right: 220, bottom: 30, background: "var(--marigold)" }} aria-hidden="true" />
      <div className="wrap" style={{ position: "relative" }}>
        {crumbs && (
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map(([n, h], i) => (
              <span key={h}>{i > 0 && " / "}{i < crumbs.length - 1 ? <a href={h}>{n}</a> : n}</span>
            ))}
          </nav>
        )}
        <h1 style={{ fontSize: "clamp(40px, 6vw, 84px)", maxWidth: "14ch" }}>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
    </section>
  );
}
