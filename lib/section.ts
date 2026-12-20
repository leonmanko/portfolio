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
