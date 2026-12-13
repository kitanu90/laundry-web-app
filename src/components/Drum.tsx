/** The hero illustration: a washing machine drum spinning with clothes and rising bubbles. */
export function Drum() {
  const bubbles = [
    [90, 470, 14, 0], [150, 500, 9, 1.2], [420, 480, 18, 2.3], [470, 520, 10, 3.1], [60, 520, 7, 4.2], [380, 540, 12, 5.1],
  ];
  return (
    <svg className="drum" viewBox="0 0 540 540" role="img" aria-label="Illustration of a washing machine drum with clothes spinning inside">
      <defs>
        <path id="ring" d="M270,270 m-235,0 a235,235 0 1,1 470,0 a235,235 0 1,1 -470,0" />
        <clipPath id="porthole"><circle cx="270" cy="270" r="150" /></clipPath>
        <radialGradient id="water" cx="50%" cy="65%" r="60%">
          <stop offset="0" stopColor="#7ef2d6" />
          <stop offset="1" stopColor="#1a22c9" />
        </radialGradient>
      </defs>
      <g className="spin">
        <text fontFamily="var(--display)" fontWeight="800" fontSize="21" fill="#ffffff">
          <textPath href="#ring" textLength="1470" lengthAdjust="spacing">FREE PICKUP ✺ MALAD ✺ KANDIVALI ✺ GOREGAON ✺ DRY CLEAN ✺ </textPath>
        </text>
      </g>
      <circle cx="270" cy="270" r="200" fill="#f5f3ec" stroke="#0d0b2e" strokeWidth="4" />
      <circle cx="270" cy="270" r="172" fill="#0d0b2e" />
      <g clipPath="url(#porthole)">
        <rect x="100" y="100" width="340" height="340" fill="url(#water)" />
        <g className="spin-fast">
          <rect x="100" y="100" width="340" height="340" fill="transparent" />
          {/* shirt */}
          <path d="M200 170 l30 -18 l22 12 l22 -12 l30 18 l-14 30 l-14 -8 v70 h-48 v-70 l-14 8 z" fill="#ffb31a" stroke="#0d0b2e" strokeWidth="3" />
          {/* sock */}
          <path d="M330 300 v50 a18 18 0 0 1 -18 18 h-30 a14 14 0 0 1 0 -28 h18 v-40 z" fill="#ff5a4e" stroke="#0d0b2e" strokeWidth="3" />
          {/* towel */}
          <rect x="160" y="300" width="80" height="58" rx="6" fill="#f5f3ec" stroke="#0d0b2e" strokeWidth="3" transform="rotate(-18 200 330)" />
          <path d="M168 318 h64 M168 330 h64" stroke="#2b3bff" strokeWidth="4" transform="rotate(-18 200 330)" />
          <circle cx="330" cy="200" r="22" fill="#5ee6c2" stroke="#0d0b2e" strokeWidth="3" />
        </g>
        <path d="M100 330 q42 -26 85 0 t85 0 t85 0 t85 0 v120 h-340 z" fill="rgba(255,255,255,.18)" className="bob" />
      </g>
      <circle cx="270" cy="270" r="150" fill="none" stroke="#f5f3ec" strokeWidth="10" />
      <path d="M190 160 a110 110 0 0 1 70 -38" stroke="rgba(255,255,255,.55)" strokeWidth="10" strokeLinecap="round" fill="none" />
      {bubbles.map(([x, y, r, d], i) => (
        <circle key={i} className="rise" style={{ animationDelay: `${d}s` }} cx={x} cy={y} r={r} fill="none" stroke="#ffffff" strokeWidth="2.5" />
      ))}
    </svg>
  );
}
