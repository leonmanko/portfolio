import fr from "@/content/fr.json";
import en from "@/content/en.json";

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Image d'un projet : chemin dans public/ (ex. "/projects/churn.webp") et texte alternatif. */
export type ProjectImage = { src: string; alt: string };

export type ProjectStatus = "inProgress" | "academic" | "team";

type Link = { label: string; href: string };

export type Project = {
  id: string;
  num: string;
  title: string;
  status: ProjectStatus | null;
  description: string;
  facts: { value: string; label: string }[];
  stack: string[];
  links: Link[];
  image: ProjectImage | null;
};

/**
 * Forme du dictionnaire, écrite d'après content/fr.json.
 * Les deux fichiers JSON sont vérifiés contre ce type à la compilation (plus bas),
 * et scripts/check-i18n.mjs vérifie au build qu'ils ont exactement les mêmes clés.
 */
export type Dictionary = {
  a11y: { skipLink: string; newTab: string; redirect: string };
  meta: { title: string; description: string; locale: string };
  nav: {
    logoText: string;
    items: { id: string; num: string; label: string }[];
    cta: string;
    langSwitch: { fr: string; en: string; ariaLabel: string };
    menu: { open: string; close: string; openLabel: string; closeLabel: string };
    ariaLabel: string;
  };
  hero: {
    firstName: string;
    lastName: string;
    fullName: string;
    slogan: Record<"line1" | "line2", { before: string; accent: string; after: string }>;
    role: string;
    description: string;
    buttons: { projects: string; github: string; linkedin: string };
    scroll: string;
    cards: { date: string; title: string; place: string | null }[];
    globeLabel: string;
  };
  marquee: string[];
  about: {
    kicker: string;
    title: string;
    paragraphs: string[];
    facts: { label: string; value: string }[];
  };
  experience: {
    kicker: string;
    title: string;
    items: {
      org: string;
      tagline: string | null;
      role: string;
      period: string;
      place: string;
      description: string;
    }[];
  };
  projects: {
    kicker: string;
    title: string;
    note: string;
    statusLabels: Record<ProjectStatus, string>;
    items: Project[];
  };
  stack: { kicker: string; title: string; groups: { name: string; items: string[] }[] };
  contact: {
    kicker: string;
    title: string;
    subtitle: string;
    localTime: string;
    email: string;
    emailCta: string;
    whatsapp: { label: string; display: string; href: string };
    links: Link[];
  };
  footer: { copyright: string; place: string; backToTop: string };
};

// Le JSON importé type `status` en `string`. On vérifie donc chaque fichier contre une
// version du type où `status` est un texte libre : la compilation échoue si une clé
// manque ou change de type. La valeur exacte de `status` est vérifiée par check-i18n.mjs.
type JsonDictionary = Omit<Dictionary, "projects"> & {
  projects: Omit<Dictionary["projects"], "items"> & {
    items: (Omit<Project, "status"> & { status: string | null })[];
  };
};
const checkedFr: JsonDictionary = fr;
const checkedEn: JsonDictionary = en;

const dictionaries = { fr: checkedFr as Dictionary, en: checkedEn as Dictionary };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export const otherLocale = (locale: Locale): Locale => (locale === "fr" ? "en" : "fr");

/** URL publique du site (Vercel). Surchargée par NEXT_PUBLIC_SITE_URL si définie. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://leonmanko.vercel.app").replace(/\/$/, "");

/** Liens externes du profil, tirés des contenus (aucune URL en dur ailleurs). */
export function profileLinks(dict: Dictionary) {
  const find = (label: string) => dict.contact.links.find((l) => l.label === label)?.href ?? "";
  return { github: find("GitHub"), linkedin: find("LinkedIn") };
}
