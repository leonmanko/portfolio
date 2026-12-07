// Géométrie du globe, commune au rendu three.js (components/Globe) et au script qui
// génère le repli SVG (scripts/build-globe-dots.mjs, lancé par Node avec ce fichier .ts).
// Repris de design/globe-topo-reference.js (renderVals). Pas de syntaxe TypeScript
// non effaçable ici (enum, namespace…) : Node doit pouvoir l'exécuter tel quel.

export const VIEW = 600; // côté du repère, en unités (la maquette : SVG 600 × 600)
export const RADIUS = 240;
export const CENTER = VIEW / 2;
export const VIEW_LAT = -9; // latitude du centre de vue, en degrés
export const RAD = Math.PI / 180;

export const LUBUMBASHI: LatLon = [-11.66, 27.48];
export const KOLWEZI: LatLon = [-10.71, 25.47];
/** Routes de données depuis Lubumbashi : Kinshasa, Johannesburg, Nairobi, Paris, Dubaï. */
export const DESTINATIONS: LatLon[] = [
  [-4.32, 15.31],
  [-26.2, 28.05],
  [-1.29, 36.82],
  [48.86, 2.35],
  [25.2, 55.27],
];

export type LatLon = [lat: number, lon: number];
export type Vec3 = [number, number, number];

/** Longitude du centre de vue au temps t (s) : 24° ± 16°. */
export const viewLon = (t: number) => 24 + 16 * Math.sin(t * 0.18);

/** Vecteur unitaire d'un point (repère three.js : x à droite, y en haut, z vers l'écran). */
export function unit(lat: number, lon: number): Vec3 {
  const p = lat * RAD;
  const l = lon * RAD;
  return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
}

/** Projection orthographique de la maquette : x, y en unités écran (y vers le haut), z = profondeur (1 = face à nous). */
export function project(lat: number, lon: number, lon0: number, lat0 = VIEW_LAT) {
  const p = lat * RAD;
  const sp = Math.sin(p);
  const cp = Math.cos(p);
  const l = (lon - lon0) * RAD;
  const sl0 = Math.sin(lat0 * RAD);
  const cl0 = Math.cos(lat0 * RAD);
  return { x: cp * Math.sin(l), y: cl0 * sp - sl0 * cp * Math.cos(l), z: sl0 * sp + cl0 * cp * Math.cos(l) };
}

/** Points d'un arc Lubumbashi → destination : 33 échantillons, élevés jusqu'à +20 % du rayon. */
export function arcSamples(dst: LatLon, steps = 32): { lat: number; lon: number; h: number }[] {
  const [la0, lo0] = LUBUMBASHI;
  const dist = Math.hypot(dst[0] - la0, dst[1] - lo0);
  const out = [];
  for (let st = 0; st <= steps; st++) {
    const s = st / steps;
    out.push({
      lat: la0 + (dst[0] - la0) * s,
      lon: lo0 + (dst[1] - lo0) * s,
      h: 1 + 0.2 * Math.sin(Math.PI * s) * Math.min(1, dist / 35),
    });
  }
  return out;
}

/** Position du satellite sur l'orbite (ellipse 330 × 74 inclinée de -20°), en coordonnées SVG (y vers le bas). */
export function satellite(t: number) {
  const a = t * 0.35;
  const ox = 330 * Math.cos(a);
  const oy = 74 * Math.sin(a);
  const rot = -20 * RAD;
  return {
    x: CENTER + ox * Math.cos(rot) - oy * Math.sin(rot),
    y: CENTER + ox * Math.sin(rot) + oy * Math.cos(rot),
    front: Math.sin(a) > 0,
  };
}

/** Données compactes de public/data/globe-dots.json : une ligne par parallèle. */
export type GlobeDots = {
  step: number;
  /** [latitude, nombre de points, décalage d'un demi-pas (0/1), terres en bits "0101…"] */
  rows: [number, number, 0 | 1, string][];
};

/** Déplie globe-dots.json en liste de points { lat, lon, land }. */
export function expandDots(data: GlobeDots) {
  const pts: { lat: number; lon: number; land: boolean }[] = [];
  for (const [lat, n, shift, bits] of data.rows) {
    for (let i = 0; i < n; i++) {
      pts.push({ lat, lon: -180 + (i * 360) / n + (shift ? 180 / n : 0), land: bits[i] === "1" });
    }
  }
  return pts;
}
