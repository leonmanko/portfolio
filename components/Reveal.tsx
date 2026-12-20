"use client";

import { useEffect } from "react";

/** Déroule chaque fil [data-wire] quand son bloc arrive à l'écran, une seule fois. */
export default function Reveal() {
  useEffect(() => {
    // un élément masqué par clip-path n'est jamais « visible » : on observe son parent
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.querySelector("[data-wire]")?.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    document.querySelectorAll("[data-wire]").forEach((el) => el.parentElement && io.observe(el.parentElement));
    document.documentElement.classList.add("js-ready");
    return () => io.disconnect();
  }, []);
  return null;
}
