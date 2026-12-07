// Generates public/images/hero-strands.svg: fine luminous strands + sparkle points that flow
// outward from the eagle's rear wing. Deterministic (seeded) so the file is reproducible.
import { writeFileSync } from "node:fs";

const out = process.argv[2];
const W = 834, H = 1200; // overlay box: rig x 40%..140%, y -10%..110%

let s = 9031;
const r = () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const lerp = (a, b, t) => a + (b - a) * t;
const f = (n) => Math.round(n * 10) / 10;

const COLORS = ["#e9f1ff", "#d6e6ff", "#bfe3ff", "#f4ead8"]; // silver-white, icy, cyan-ice, champagne
const paths = [];
const dots = [];

// Strand families: [count, start x range, start y range, base angle range (deg), length range]
const FAMILIES = [
  [62, [250, 520], [110, 420], [-52, -16], [220, 600]], // upper wing → upper right
  [48, [300, 560], [380, 720], [-16, 14], [240, 620]], // trailing edge → right
  [50, [240, 520], [680, 980], [10, 46], [200, 540]], // lower wing / tail → lower right
];

for (const [count, xr, yr, ar, lr] of FAMILIES) {
  for (let i = 0; i < count; i++) {
    const x0 = lerp(xr[0], xr[1], r());
    const y0 = lerp(yr[0], yr[1], r());
    const ang = (lerp(ar[0], ar[1], r()) * Math.PI) / 180;
    const len = lerp(lr[0], lr[1], r());
    const bend = (r() - 0.5) * 1.5; // wave; mixed C- and S-curves
    const sCurve = r() > 0.45 ? -1 : 0.6;
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const nx = -dy, ny = dx;
    const p = (t, k) => [x0 + dx * len * t + nx * len * k, y0 + dy * len * t + ny * len * k];
    const c1 = p(0.33, bend * 0.35);
    const c2 = p(0.66, sCurve * bend * 0.3);
    const e = p(1, bend * 0.18 + (r() - 0.5) * 0.12);
    const color = COLORS[Math.floor(r() * 3)];
    const width = f(lerp(0.35, 1.05, r() ** 2));
    const op = f(lerp(0.2, 0.62, r()));
    const grad = `g${Math.floor(r() * 3)}`;
    paths.push(
      `<path d="M${f(x0)} ${f(y0)}C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(e[0])} ${f(e[1])}" stroke="${color}" stroke-width="${width}" stroke-opacity="${op}" mask="url(#${grad})"/>`,
    );
    // sparkle points along the strand
    const n = Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      const t = lerp(0.15, 0.95, r());
      const u = 1 - t;
      const x = u ** 3 * x0 + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t ** 3 * e[0];
      const y = u ** 3 * y0 + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t ** 3 * e[1];
      dots.push([x, y]);
    }
  }
}
// free-floating dust towards the corners
for (let i = 0; i < 140; i++) dots.push([lerp(330, W, r()), lerp(0, H, r())]);

const dotSvg = dots
  .map(([x, y]) => {
    const big = r() > 0.9;
    const rad = f(big ? lerp(1.2, 2, r()) : lerp(0.45, 1.1, r()));
    const col = r() > 0.72 ? "#f6e7c8" : r() > 0.4 ? "#ffffff" : "#cfe8ff";
    const op = f(lerp(0.45, 1, r()));
    const halo = big ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad * 3.2)}" fill="${col}" opacity="0.12"/>` : "";
    return `${halo}<circle cx="${f(x)}" cy="${f(y)}" r="${rad}" fill="${col}" opacity="${op}"/>`;
  })
  .join("");

// Each strand fades in from its root and out at its tip (masks in user space along x).
const masks = [0, 1, 2]
  .map(
    (i) => `<linearGradient id="lg${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="${0.2 + i * 0.08}" stop-color="#fff"/><stop offset="${0.62 + i * 0.08}" stop-color="#fff" stop-opacity="0.85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="g${i}" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#lg${i})"/></mask>`,
  )
  .join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" fill="none" stroke-linecap="round"><defs>${masks}</defs><g>${paths.join("")}</g><g>${dotSvg}</g></svg>`;
writeFileSync(out, svg);
console.log(`${paths.length} strands, ${dots.length} points, ${(svg.length / 1024).toFixed(1)} KB`);
