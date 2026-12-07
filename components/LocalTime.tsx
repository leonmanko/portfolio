"use client";

import { useSyncExternalStore } from "react";
import type { Locale } from "@/lib/i18n";

// Abonnement à l'horloge : un rappel au début de chaque minute.
function subscribe(onChange: () => void) {
  let timer = 0;
  const schedule = () => {
    timer = window.setTimeout(() => {
      onChange();
      schedule();
    }, 60_000 - (Date.now() % 60_000) + 50);
  };
  schedule();
  return () => window.clearTimeout(timer);
}

const formatters: Partial<Record<Locale, Intl.DateTimeFormat>> = {};
const format = (locale: Locale) =>
  (formatters[locale] ??= new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Africa/Lubumbashi",
  }));

/**
 * « Il est 14:32 à Lubumbashi (UTC+2). » — l'heure n'est calculée que dans le navigateur
 * (le serveur rend la phrase invisible mais à sa place : pas d'erreur d'hydratation, pas de saut).
 */
export default function LocalTime({ locale, template, className }: { locale: Locale; template: string; className?: string }) {
  const time = useSyncExternalStore(
    subscribe,
    () => format(locale).format(Date.now()),
    () => null,
  );
  const [before, after = ""] = template.split("{time}");
  return (
    <p className={className} style={time ? undefined : { visibility: "hidden" }} aria-live="off">
      {before}
      <time>{time ?? "00:00"}</time>
      {after}
    </p>
  );
}
