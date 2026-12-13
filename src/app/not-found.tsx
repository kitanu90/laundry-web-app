export default function NotFound() {
  return (
    <main style={{ minHeight: "80vh", display: "grid", placeItems: "center", background: "var(--cobalt)", color: "var(--foam)", textAlign: "center", padding: 24 }}>
      <div>
        <h1>Lost sock.</h1>
        <p className="lead" style={{ margin: "0 auto 24px" }}>This page went missing in the wash.</p>
        <a className="btn gold" href="/">Back home</a>
      </div>
    </main>
  );
}
