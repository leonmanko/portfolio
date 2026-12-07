"use client";

import { useEffect, useRef, useState } from "react";
import { CENTER, LUBUMBASHI, RADIUS, VIEW, project } from "@/lib/globe-math";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./Globe.module.css";

type Mode = "pending" | "webgl" | "static";

// Position du libellé LUBUMBASHI sur le globe figé (vue centrée sur 24° E, comme le SVG de repli).
const still = project(LUBUMBASHI[0], LUBUMBASHI[1], 24);
const STILL_LABEL = { x: CENTER + RADIUS * still.x + 58, y: CENTER - RADIUS * still.y + 30 };

function canUseWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Appareil faible (DESIGN.md § 7) : 4 cœurs ou moins ET écran étroit. */
const isWeakDevice = () => (navigator.hardwareConcurrency || 8) <= 4 && window.innerWidth < 768;

/**
 * Globe du hero. Le texte s'affiche d'abord ; le module three.js n'est chargé qu'ensuite,
 * quand le navigateur est libre. Sans WebGL, avec reduced-motion ou sur un appareil
 * faible, on affiche le SVG statique généré au build (public/data/globe-fallback.svg).
 */
export default function Globe({ label }: { label: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [mode, setMode] = useState<Mode>("pending");

  useEffect(() => {
    const box = boxRef.current;
    const labelEl = labelRef.current;
    if (!box || !labelEl) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    const start = async () => {
      if (cancelled) return;
      if (prefersReducedMotion() || isWeakDevice() || !canUseWebGL()) {
        setMode("static");
        return;
      }
      try {
        const [{ mountGlobe }, dotsRes] = await Promise.all([
          import("./scene"),
          fetch("/data/globe-dots.json"),
        ]);
        if (!dotsRes.ok) throw new Error(`globe-dots.json : ${dotsRes.status}`);
        const dots = await dotsRes.json();
        if (cancelled) return;
        cleanup = mountGlobe(box, labelEl, dots, {
          light: window.innerWidth < 768,
          onFail: () => {
            cleanup?.();
            cleanup = undefined;
            setMode("static");
          },
        });
        setMode("webgl");
      } catch (err) {
        console.warn("Globe : repli statique", err);
        if (!cancelled) setMode("static");
      }
    };

    // Après le chargement de la page et un moment de calme : le texte passe avant la 3D.
    const idle = (fn: () => void) => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(fn, { timeout: 1500 });
      else setTimeout(fn, 200);
    };
    const kick = () => idle(() => void start());
    if (document.readyState === "complete") kick();
    else window.addEventListener("load", kick, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", kick);
      cleanup?.();
    };
  }, []);

  const labelStyle =
    mode === "static"
      ? { left: `${(STILL_LABEL.x / VIEW) * 100}%`, top: `${(STILL_LABEL.y / VIEW) * 100}%` }
      : undefined;

  return (
    <div ref={boxRef} className={styles.globe} data-mode={mode} aria-hidden="true">
      {mode === "static" && (
        // eslint-disable-next-line @next/next/no-img-element -- SVG statique généré au build
        <img className={styles.still} src="/data/globe-fallback.svg" alt="" decoding="async" />
      )}
      <span ref={labelRef} className={styles.label} style={labelStyle}>
        {label}
      </span>
    </div>
  );
}
