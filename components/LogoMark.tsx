/**
 * Monogramme LM : un fil orange dessine le L et porte le M.
 * Mêmes tracés que public/brand/*.svg et public/favicon.svg.
 */
export default function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" strokeWidth="9" aria-hidden="true">
      <path d="M8.5 4v37a14 14 0 0 0 14 14H60" stroke="var(--color-wire-orange)" />
      <path d="M24.5 43V17.5a7.5 7.5 0 0 1 15 0V43M39.5 17.5a7.5 7.5 0 0 1 15 0V43" stroke="currentColor" />
    </svg>
  );
}
