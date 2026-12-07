"use client";

import { useEffect } from "react";
import { prefersReducedMotion, scrollToElement, setLenis } from "@/lib/motion";

/**
 * Animations (DESIGN.md § 9), une seule idée à la fois :
 *  - chargement : le nom lettre par lettre, puis le slogan ligne par ligne, puis le reste (< 1,6 s) ;
 *  - au scroll : chaque bloc [data-reveal] monte de 32 px en fondu, une seule fois ;
 *  - bandeau : défilement continu qui accélère avec la vitesse du scroll ;
 *  - défilement fluide (Lenis) et ancres.
 * Avec prefers-reduced-motion : rien de tout ça, défilement natif.
 * GSAP et Lenis sont chargés après le premier rendu, hors du JS initial.
 */
export default function Motion() {
  useEffect(() => {
    const html = document.documentElement;
    if (prefersReducedMotion()) return;

    let disposed = false;
    let teardown: (() => void) | undefined;

    (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("lenis"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);

      // Défilement fluide, piloté par le ticker de GSAP pour rester synchrone avec ScrollTrigger.
      const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1 });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const ctx = gsap.context(() => {
        // Le filet de sécurité de layout.tsx a pu tout réafficher si le chargement a été long :
        // dans ce cas, on ne cache plus rien (pas de second flash).
        const animateIn = html.classList.contains("js-motion");
        const q = <T extends Element = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel);

        if (animateIn) {
          const letters = q("[data-intro='letter']");
          const lines = q("[data-intro='line']");
          const rest = q("[data-intro='fade']");
          const reveals = q("[data-reveal]");
          gsap.set(letters, { yPercent: 40, opacity: 0 });
          gsap.set(lines, { y: 20, opacity: 0 });
          gsap.set(rest, { opacity: 0 });
          gsap.set(reveals, { y: 32, opacity: 0 });
          html.classList.add("motion-ready");

          gsap
            .timeline({ defaults: { ease: "power3.out" } })
            .to(letters, { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.04 }, 0)
            .to(lines, { y: 0, opacity: 1, duration: 0.55, stagger: 0.1 }, 0.5)
            .to(rest, { opacity: 1, duration: 0.5, ease: "power1.out" }, 0.9); // fin à 1,4 s

          for (const el of reveals) {
            ScrollTrigger.create({
              trigger: el,
              start: "top 88%",
              once: true,
              onEnter: () => gsap.to(el, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }),
            });
          }
        } else {
          html.classList.add("motion-ready");
        }

        // Bandeau : boucle de -50 %, accélérée par la vitesse du scroll puis ralentie en douceur.
        const track = document.querySelector<HTMLElement>("[data-marquee]");
        if (track) {
          const loop = gsap.to(track, { xPercent: -50, duration: 26, ease: "none", repeat: -1 });
          let boost = 0;
          ScrollTrigger.create({
            onUpdate: (self) => {
              boost = Math.max(boost, Math.min(Math.abs(self.getVelocity()) / 500, 4));
            },
          });
          const decay = () => {
            boost *= 0.92;
            loop.timeScale(1 + boost);
          };
          gsap.ticker.add(decay);
          return () => gsap.ticker.remove(decay);
        }
      });

      // Ancres internes : défilement fluide puis focus sur la cible (clavier et lecteurs d'écran).
      const onClick = (e: MouseEvent) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[href^='#']");
        if (!a) return;
        const hash = a.getAttribute("href") ?? "";
        const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
        if (!target) return;
        e.preventDefault();
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        scrollToElement(target, hash);
      };
      document.addEventListener("click", onClick);

      // Arrivée avec une ancre (ex. changement de langue) : ScrollTrigger doit connaître la position.
      if (location.hash) requestAnimationFrame(() => ScrollTrigger.refresh());

      teardown = () => {
        document.removeEventListener("click", onClick);
        ctx.revert();
        gsap.ticker.remove(tick);
        lenis.destroy();
        setLenis(null);
      };
    })().catch((err) => {
      console.warn("Animations désactivées :", err);
      html.classList.add("motion-ready");
    });

    return () => {
      disposed = true;
      teardown?.();
    };
  }, []);

  return null;
}
