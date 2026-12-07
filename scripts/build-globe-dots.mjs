// Génère, à partir de world-atlas (land-110m) :
//   public/data/globe-dots.json     la grille de points du globe (terre / océan), < 60 Ko
//   public/data/globe-fallback.svg  le globe statique (sans WebGL, reduced-motion, appareil faible)
// Ces paquets (world-atlas, topojson-client, d3-geo) sont des dépendances de développement :
// rien n'est envoyé au navigateur. Lancer avec `npm run data`.
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { geoContains } from "d3-geo";
import { feature } from "topojson-client";
import {
  CENTER, DESTINATIONS, KOLWEZI, LUBUMBASHI, RADIUS, VIEW,
  arcSamples, expandDots, project, satellite,
} from "../lib/globe-math.ts";

const OUT = new URL("../public/data/", import.meta.url);
mkdirSync(OUT, { recursive: true });

// 1. Grille de points : pas de 3°, round(120·cos(lat)) points par parallèle, une ligne sur deux décalée.
const topo = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/land-110m.json", import.meta.url), "utf8"));
const land = feature(topo, topo.objects.land);
const STEP = 3;
const rows = [];
for (let lat = -84; lat <= 84; lat += STEP) {
  const n = Math.max(1, Math.round(120 * Math.cos((lat * Math.PI) / 180)));
  const shift = ((lat + 84) / STEP) % 2 === 0 ? 0 : 1;
  let bits = "";
  for (let i = 0; i < n; i++) {
    const lon = -180 + (i * 360) / n + (shift ? 180 / n : 0);
    bits += geoContains(land, [lon, lat]) ? "1" : "0";
  }
  rows.push([lat, n, shift, bits]);
}
const dots = { step: STEP, rows };
writeFileSync(new URL("globe-dots.json", OUT), JSON.stringify(dots));

// 2. Repli SVG statique : même rendu que le globe animé, figé (vue centrée sur 24° E).
const f1 = (v) => +v.toFixed(1);
const sx = (x) => f1(CENTER + RADIUS * x);
const sy = (y) => f1(CENTER - RADIUS * y);
const LON0 = 24;
const pts = expandDots(dots);

let circles = "";
pts.forEach((p, i) => {
  if (!p.land && i % 3) return; // un point d'océan sur trois
  const q = project(p.lat, p.lon, LON0);
  if (q.z <= 0.02) return; // face arrière cachée
  const r = p.land ? 0.8 + 1.2 * q.z : 0.6 + 0.6 * q.z;
  const o = p.land ? 0.2 + 0.75 * q.z : 0.12 + 0.3 * q.z;
  circles += `<circle cx="${sx(q.x)}" cy="${sy(q.y)}" r="${r.toFixed(2)}" fill="${p.land ? "#D6E4FF" : "#3B7BFF"}" opacity="${o.toFixed(2)}"/>`;
});

let arcs = "";
let ends = "";
for (const dst of DESTINATIONS) {
  let d = "";
  let pen = false;
  for (const s of arcSamples(dst)) {
    const q = project(s.lat, s.lon, LON0);
    if (q.z > -0.1) {
      d += `${pen ? "L" : "M"}${f1(CENTER + RADIUS * s.h * q.x)} ${f1(CENTER - RADIUS * s.h * q.y)}`;
      pen = true;
    } else pen = false;
  }
  if (d) arcs += `<path d="${d}" stroke-opacity=".3"/><path d="${d}" stroke-width="1.8" stroke-dasharray="3 14"/>`;
  const e = project(dst[0], dst[1], LON0);
  if (e.z > 0) ends += `<circle cx="${sx(e.x)}" cy="${sy(e.y)}" r="2.6"/>`;
}

const lb = project(LUBUMBASHI[0], LUBUMBASHI[1], LON0);
const kz = project(KOLWEZI[0], KOLWEZI[1], LON0);
const sat = satellite(2 / 0.35); // un instant où le satellite passe devant
const lbx = sx(lb.x);
const lby = sy(lb.y);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW} ${VIEW}">` +
  `<circle cx="300" cy="300" r="240" fill="#04060B" opacity=".62"/>` +
  `<g fill="none" stroke="#3B7BFF"><circle cx="300" cy="300" r="247" stroke-opacity=".38"/><circle cx="300" cy="300" r="258" stroke-opacity=".16"/><circle cx="300" cy="300" r="272" stroke-opacity=".07"/></g>` +
  `<ellipse cx="300" cy="300" rx="330" ry="74" transform="rotate(-20 300 300)" fill="none" stroke="#F2F4F8" stroke-opacity=".14"/>` +
  `<g>${circles}</g>` +
  `<g fill="none" stroke="#3B7BFF">${arcs}</g>` +
  `<g fill="#F2F4F8">${ends}</g>` +
  `<circle cx="${sx(kz.x)}" cy="${sy(kz.y)}" r="2.6" fill="#E39462"/>` +
  `<circle cx="${lbx}" cy="${lby}" r="5" fill="#E39462"/>` +
  `<line x1="${lbx}" y1="${lby}" x2="${f1(lbx + 52)}" y2="${f1(lby + 26)}" stroke="#E39462" stroke-opacity=".7"/>` +
  `<rect x="${f1(sat.x)}" y="${f1(sat.y)}" width="6" height="6" fill="#3B7BFF"/>` +
  `</svg>`;
writeFileSync(new URL("globe-fallback.svg", OUT), svg);

const kb = (name) => (statSync(new URL(name, OUT)).size / 1024).toFixed(1) + " Ko";
console.log(`globe-dots.json : ${pts.length} points, ${pts.filter((p) => p.land).length} sur les terres, ${kb("globe-dots.json")}`);
console.log(`globe-fallback.svg : ${kb("globe-fallback.svg")}`);
