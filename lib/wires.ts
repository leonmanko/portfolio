import type { Dictionary } from "./i18n";

/** Un câble Ethernet contient huit fils : ici, deux expériences puis six projets. */
export const WIRES = 8;

export const experienceAnchor = (org: string) => `experience-${org.toLowerCase()}`;
export const projectAnchor = (id: string) => `project-${id}`;

/** Classe de couleur de la broche i (0 à 7), définie dans app/globals.css. Au-delà de huit, on recommence. */
export const wireClass = (i: number) => `w${(i % WIRES) + 1}`;

/** Les entrées portées par les fils, dans l'ordre de la page. */
export function wireEntries(dict: Dictionary): { href: string; label: string }[] {
  return [
    ...dict.experience.items.map((e) => ({ href: `#${experienceAnchor(e.org)}`, label: e.org })),
    // « GridWorld : programmation dynamique » → « GridWorld » : le fil n'a la place que pour le nom
    ...dict.projects.items.map((p) => ({ href: `#${projectAnchor(p.id)}`, label: p.title.split(/\s*:\s/)[0] ?? p.title })),
  ].slice(0, WIRES);
}
