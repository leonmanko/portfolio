// Génère public/data/topo.svg : la carte topographique en fond du hero (DESIGN.md § 8).
// Algorithme repris de design/globe-topo-reference.js (build()) : champ scalaire de
// 6 collines gaussiennes + léger bruit, lignes de niveau par marching squares, 21 niveaux.
// Pour rester sous 80 Ko, les petits segments sont raccordés en polylignes puis simplifiés
// (Ramer-Douglas-Peucker), et les coordonnées sont écrites en relatif.
import { mkdirSync, statSync, writeFileSync } from "node:fs";

const W = 1440;
const H = 900;
const S = 12;
const TOLERANCE = 0.6; // écart maximal toléré par la simplification, en px du repère 1440 × 900

const hills = [[260, 720, 260, 1], [1150, 230, 330, 0.95], [820, 660, 210, 0.55], [140, 140, 190, 0.5], [1330, 820, 230, 0.7], [600, 180, 160, 0.4]];
const f = (x, y) => {
  let v = 0.06 * Math.sin(x / 95) * Math.cos(y / 72);
  for (const [hx, hy, sg, a] of hills) {
    const dx = x - hx;
    const dy = y - hy;
    v += a * Math.exp(-(dx * dx + dy * dy) / (2 * sg * sg));
  }
  return v;
};

const cols = W / S + 1;
const rows = H / S + 1;
const grid = [];
for (let r = 0; r < rows; r++) {
  grid.push([]);
  for (let c = 0; c < cols; c++) grid[r].push(f(c * S, r * S));
}

const table = { 1: [["L", "B"]], 2: [["B", "R"]], 3: [["L", "R"]], 4: [["T", "R"]], 5: [["T", "L"], ["B", "R"]], 6: [["T", "B"]], 7: [["T", "L"]], 8: [["T", "L"]], 9: [["T", "B"]], 10: [["T", "R"], ["L", "B"]], 11: [["T", "R"]], 12: [["L", "R"]], 13: [["B", "R"]], 14: [["L", "B"]] };

/** Segments d'un niveau, comme dans la maquette. */
function segments(L) {
  const segs = [];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = grid[r][c], b = grid[r][c + 1], cc = grid[r + 1][c + 1], dd = grid[r + 1][c];
      const code = (a > L ? 8 : 0) + (b > L ? 4 : 0) + (cc > L ? 2 : 0) + (dd > L ? 1 : 0);
      const pairs = table[code];
      if (!pairs) continue;
      const x0 = c * S, y0 = r * S;
      const P = {
        T: [x0 + ((L - a) / (b - a)) * S, y0],
        R: [x0 + S, y0 + ((L - b) / (cc - b)) * S],
        B: [x0 + ((L - dd) / (cc - dd)) * S, y0 + S],
        L: [x0, y0 + ((L - a) / (dd - a)) * S],
      };
      for (const [p, q] of pairs) segs.push([P[p], P[q]]);
    }
  }
  return segs;
}

/** Raccorde les segments qui partagent une extrémité en polylignes. */
function chain(segs) {
  const key = (p) => `${p[0].toFixed(3)},${p[1].toFixed(3)}`;
  const at = new Map();
  segs.forEach((s, i) => {
    for (const p of s) {
      const k = key(p);
      if (!at.has(k)) at.set(k, []);
      at.get(k).push(i);
    }
  });
  const used = new Uint8Array(segs.length);
  const next = (p) => (at.get(key(p)) || []).find((i) => !used[i]);
  const lines = [];
  for (let i = 0; i < segs.length; i++) {
    if (used[i]) continue;
    used[i] = 1;
    const line = [segs[i][0], segs[i][1]];
    for (const dir of [1, -1]) {
      for (;;) {
        const end = dir === 1 ? line[line.length - 1] : line[0];
        const j = next(end);
        if (j === undefined) break;
        used[j] = 1;
        const [a, b] = segs[j];
        const other = key(a) === key(end) ? b : a;
        if (dir === 1) line.push(other); else line.unshift(other);
      }
    }
    lines.push(line);
  }
  return lines;
}

function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const [ax, ay] = pts[0];
  const [bx, by] = pts[pts.length - 1];
  const len = Math.hypot(bx - ax, by - ay) || 1e-9;
  let max = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    const d = Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / len;
    if (d > max) { max = d; idx = i; }
  }
  if (max <= tol) return [pts[0], pts[pts.length - 1]];
  return [...simplify(pts.slice(0, idx + 1), tol).slice(0, -1), ...simplify(pts.slice(idx), tol)];
}

/** Chemin SVG en coordonnées relatives arrondies au pixel, sans accumuler l'erreur. */
function toPath(line) {
  let d = "";
  let px = 0, py = 0;
  line.forEach((p, i) => {
    const x = Math.round(p[0]);
    const y = Math.round(p[1]);
    if (i === 0) d += `M${x} ${y}`;
    else if (x !== px || y !== py) d += `l${x - px} ${y - py}`.replace(/ -/g, "-");
    px = x; py = y;
  });
  return d;
}

const minor = [];
const major = [];
let idx = 0;
for (let L = 0.06; L < 1.3; L += 0.06) {
  const d = chain(segments(L)).map((l) => toPath(simplify(l, TOLERANCE))).join("");
  (idx % 4 === 0 ? major : minor).push(d);
  idx++;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" fill="none">` +
  `<path stroke="#121C33" stroke-width=".8" d="${minor.join("")}"/>` +
  `<path stroke="#1E2F55" stroke-width="1.2" d="${major.join("")}"/>` +
  `</svg>`;

const out = new URL("../public/data/", import.meta.url);
mkdirSync(out, { recursive: true });
writeFileSync(new URL("topo.svg", out), svg);
const size = statSync(new URL("topo.svg", out)).size;
console.log(`topo.svg : ${idx} niveaux, ${(size / 1024).toFixed(1)} Ko`);
if (size > 80 * 1024) {
  console.error("topo.svg dépasse 80 Ko : augmenter TOLERANCE.");
  process.exit(1);
}
