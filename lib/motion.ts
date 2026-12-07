import type Lenis from "lenis";

// État partagé du défilement fluide : créé par components/Motion.tsx, utilisé par le menu
// mobile (bloquer le défilement) et les liens d'ancre. Null si reduced-motion.
let lenis: Lenis | null = null;

export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};
export const getLenis = () => lenis;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Courbe des survols et transitions (DESIGN.md § 9). */
export const EASE = "cubic-bezier(.2,.7,.2,1)";

/** Fait défiler jusqu'à un élément (fluide si Lenis est actif), puis lui donne le focus. */
export function scrollToElement(el: HTMLElement, hash?: string) {
  const done = () => el.focus({ preventScroll: true });
  if (lenis) lenis.scrollTo(el, { onComplete: done });
  else {
    el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    done();
  }
  if (hash) history.pushState(null, "", hash);
}

/** Identifiant de la section affichée (celle qui occupe le haut de l'écran), ou null en haut de page. */
export function currentSectionId(ids: string[]): string | null {
  let current: string | null = null;
  const line = window.innerHeight * 0.35;
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= line) current = id;
  }
  return current;
}
