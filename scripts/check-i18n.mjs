// Vérifie que content/fr.json et content/en.json ont exactement la même forme :
// mêmes clés, mêmes longueurs de listes, mêmes types (texte, nombre, null, objet).
// Lancé automatiquement avant `npm run build` (script "prebuild").
import { readFileSync } from "node:fs";

const load = (l) => JSON.parse(readFileSync(new URL(`../content/${l}.json`, import.meta.url), "utf8"));
const fr = load("fr");
const en = load("en");
const errors = [];

const kind = (v) => (v === null ? "null" : Array.isArray(v) ? "array" : typeof v);

function walk(a, b, path) {
  const ka = kind(a);
  const kb = kind(b);
  // `image` et `status` peuvent valoir null dans une langue seulement le temps d'une saisie : on l'interdit quand même.
  if (ka !== kb) return errors.push(`${path} : ${ka} en FR, ${kb} en EN`);
  if (ka === "array") {
    if (a.length !== b.length) errors.push(`${path} : ${a.length} éléments en FR, ${b.length} en EN`);
    a.forEach((x, i) => i < b.length && walk(x, b[i], `${path}[${i}]`));
  } else if (ka === "object") {
    for (const k of Object.keys(a)) if (!(k in b)) errors.push(`${path}.${k} : absent en EN`);
    for (const k of Object.keys(b)) if (!(k in a)) errors.push(`${path}.${k} : absent en FR`);
    for (const k of Object.keys(a)) if (k in b) walk(a[k], b[k], `${path}.${k}`);
  } else if (ka === "string" && a.trim() === "" ) {
    errors.push(`${path} : texte vide en FR`);
  }
}

walk(fr, en, "content");

// Les identifiants techniques doivent être identiques dans les deux langues.
fr.nav.items.forEach((it, i) => it.id !== en.nav.items[i]?.id && errors.push(`nav.items[${i}].id diffère`));
fr.projects.items.forEach((it, i) => it.id !== en.projects.items[i]?.id && errors.push(`projects.items[${i}].id diffère`));

// Statut d'un projet : une des clés de statusLabels, ou null.
for (const [l, d] of [["FR", fr], ["EN", en]]) {
  const allowed = Object.keys(d.projects.statusLabels);
  d.projects.items.forEach((p) => {
    if (p.status !== null && !allowed.includes(p.status)) errors.push(`${l} projects.${p.id}.status : "${p.status}" inconnu (${allowed.join(", ")} ou null)`);
    if (p.image !== null && (typeof p.image?.src !== "string" || typeof p.image?.alt !== "string" || !p.image.alt.trim()))
      errors.push(`${l} projects.${p.id}.image : attendu { "src": "/projects/…", "alt": "texte alternatif" } ou null`);
  });
}

if (errors.length) {
  console.error("check-i18n : FR et EN ne correspondent pas :\n  " + errors.join("\n  "));
  process.exit(1);
}
console.log("check-i18n : FR et EN ont la même structure.");
