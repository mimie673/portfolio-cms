const COLORS = ["#7B5EA7", "#9A82C9", "#C9B8EC", "#B39CDB"];

// [centre x, centre y, spread] for each cluster of flowers
const CLUSTERS: [number, number, number][] = [
  [80, 215, 55],
  [330, 190, 60],
  [210, 118, 65],
  [150, 240, 40],
  [260, 205, 45],
];

// Small seeded random generator: the server and the browser
// draw exactly the same tree, so there is no hydration mismatch.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number) => Math.round(n * 100) / 100;

type Bloom = { x: number; y: number; size: number; shade: number; delay: number };

function buildBlooms(): Bloom[] {
  const random = mulberry32(7);
  const blooms: Bloom[] = [];
  let count = 0;

  for (const [cx, cy, spread] of CLUSTERS) {
    for (let i = 0; i < 22; i++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * spread;
      blooms.push({
        x: round(cx + Math.cos(angle) * distance),
        y: round(cy + Math.sin(angle) * distance * 0.7),
        size: round(5 + random() * 6),
        shade: i,
        delay: count++ * 18,
      });
    }
  }
  return blooms;
}

// Built once when the file loads, not on every render
const BLOOMS = buildBlooms();

export default function JacarandaTree({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 460" aria-hidden="true" className={className}>
      <path
        d="M200 460 C196 380 210 330 190 270 M192 300 C150 250 120 230 80 220 M196 280 C240 230 290 200 330 190 M190 270 C185 220 200 170 210 120"
        stroke="#44624A"
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
      {BLOOMS.map((b, k) => (
        <g key={k} className="bloom" style={{ animationDelay: `${b.delay}ms` }}>
          {[0, 1, 2, 3, 4].map((p) => (
            <ellipse
              key={p}
              cx={b.x}
              cy={round(b.y - b.size * 0.6)}
              rx={round(b.size * 0.45)}
              ry={round(b.size * 0.7)}
              fill={COLORS[(b.shade + p) % 4]}
              transform={`rotate(${p * 72} ${b.x} ${b.y})`}
            />
          ))}
          <circle cx={b.x} cy={b.y} r={round(b.size * 0.22)} fill="#F6F2FB" />
        </g>
      ))}
    </svg>
  );
}