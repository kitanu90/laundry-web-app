import { brand, waLink } from "@/config/brand";
import { areas, services } from "@/lib/catalog";
import { Drum } from "@/components/Drum";
import { PinCheck } from "@/components/PinCheck";
import { JsonLd } from "@/components/JsonLd";
import { faqLd, faqs, localBusiness } from "@/lib/seo";

export default function Home() {
  const words = ["Wash & Fold", "Dry Cleaning", "Steam Ironing", "Shoe Care", "Curtains", "Sarees", "Suits", "Free Pickup"];
  return (
    <>
      <JsonLd data={localBusiness()} />
      <JsonLd data={faqLd(faqs)} />

      <section className="hero">
        <div className="wrap">
          <div>
            <h1>
              Clean is an <em>art form.</em>
            </h1>
            <p className="lead">
              {brand.name} picks up your laundry from your door in Malad, Kandivali and Goregaon, cleans every piece with care, and brings it back
              fresh, pressed and tagged so nothing ever goes missing.
            </p>
            <div className="hero-cta">
              <a className="btn gold" href="/book/">Book a free pickup</a>
              <a className="btn ghost" href={waLink("Hi! I'd like to book a laundry pickup.")} target="_blank" rel="noopener">
                Chat on WhatsApp
              </a>
            </div>
            <PinCheck />
          </div>
          <Drum />
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="track">
          {[...words, ...words].map((w, i) => <span key={i}>{w}</span>)}
        </div>
      </div>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="kicker">What we clean</span>
              <h2>Six ways to never do laundry again.</h2>
            </div>
            <a className="btn ghost" href="/pricing/">See all prices</a>
          </div>
          <div className="grid g3">
            {services.map((s) => (
              <a key={s.slug} href={`/services/${s.slug}/`} className="svc">
                <span className="blob" style={{ background: s.color }} />
                <h3>{s.name}</h3>
                <p className="muted">{s.short}</p>
                <span className="small">Ready in {s.turnaround}</span>
                <span className="price">
                  From ₹{s.from} <small>{s.unit}</small>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="sec ink">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="kicker">How it works</span>
              <h2>Four taps. Zero trips to the dhobi.</h2>
            </div>
          </div>
          <div className="grid g4 steps">
            {[
              ["Book", "Pick a slot on the website, the app or WhatsApp. Takes under a minute."],
              ["We collect", "A rider picks up from your door, counts your pieces and gives you a receipt."],
              ["We clean", "Every garment is tagged, cleaned to its fabric, pressed and quality checked."],
              ["We deliver", "Fresh clothes back at your door. Pay by UPI, card or cash and get a GST bill."],
            ].map(([t, d], i) => (
              <div className="step" key={t}>
                <div className="num">{i + 1}</div>
                <h3>{t}</h3>
                <p className="muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec white">
        <div className="wrap grid g2" style={{ alignItems: "center", gap: 48 }}>
          <div>
            <span className="kicker">Never lose a sock again</span>
            <h2>Every piece tagged. Every step tracked.</h2>
            <p className="lead muted">
              When your clothes arrive, each one gets its own tag. It is scanned through washing, drying, ironing and a final quality check, and you
              get a WhatsApp message when it is ready.
            </p>
            <div className="row" style={{ marginTop: 20 }}>
              <a className="btn" href="/track/">Track an order</a>
              <a className="btn ghost" href="/account/">Open the customer app</a>
            </div>
          </div>
          <div className="card" style={{ background: "var(--foam)", border: "2px solid var(--ink)" }}>
            <div className="row between" style={{ marginBottom: 18 }}>
              <b style={{ fontFamily: "var(--display)", fontSize: 22 }}>Order FF-1024</b>
              <span className="badge ready">Ready</span>
            </div>
            <ol className="timeline">
              {["Picked up from home", "Received and tagged", "Washing", "Ironing", "Quality check", "Ready for delivery"].map((t, i) => (
                <li key={t} className={i < 5 ? "done" : "now"}>
                  <span className="dot" />
                  <span>{t}</span>
                </li>
              ))}
            </ol>
            <p className="small muted" style={{ margin: 0 }}>Sample order, for illustration.</p>
          </div>
        </div>
      </section>

      <section className="sec cobalt">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="kicker">Where we pick up</span>
              <h2>Your neighbourhood laundry, on wheels.</h2>
            </div>
          </div>
          <div className="grid g3">
            {areas.map((a) => (
              <a key={a.slug} className="area-card" href={`/areas/${a.slug}/`}>
                <h3>{a.name}</h3>
                <p className="muted">{a.intro}</p>
                <div className="chips">{a.pincodes.map((p) => <span className="chip" key={p}>{p}</span>)}</div>
              </a>
            ))}
          </div>
          <div className="big-stats" style={{ marginTop: 56 }}>
            <div><b>₹0</b>pickup and delivery on orders above ₹399</div>
            <div><b>24h</b>express turnaround on wash and fold</div>
            <div><b>18%</b>GST invoice on WhatsApp for every order</div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap grid g2" style={{ gap: 48 }}>
          <div>
            <span className="kicker">Questions</span>
            <h2>Good to know.</h2>
            <p className="muted">Still curious? Message us on WhatsApp, we reply within minutes during store hours.</p>
          </div>
          <div className="faq">
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cta-band">
            <h2 style={{ margin: 0 }}>Your weekend called. It wants you back.</h2>
            <div className="row">
              <a className="btn" href="/book/">Book a free pickup</a>
              <a className="btn ghost" href={`tel:${brand.phoneHref}`}>Call {brand.phone}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
