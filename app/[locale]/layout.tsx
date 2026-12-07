import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";
import { getDictionary, isLocale, locales, siteUrl, type Locale } from "@/lib/i18n";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { meta } = getDictionary(locale);
  return {
    metadataBase: new URL(siteUrl),
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: { fr: "/fr", en: "/en", "x-default": "/fr" },
    },
    openGraph: {
      type: "website",
      url: `/${locale}`,
      title: meta.title,
      description: meta.description,
      siteName: "Léon Manko Mwamba",
      locale: meta.locale,
      alternateLocale: locales.filter((l) => l !== locale).map((l) => getDictionary(l).meta.locale),
    },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description },
    icons: { icon: { url: "/favicon.svg", type: "image/svg+xml" } },
    formatDetection: { telephone: false, email: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#04060B",
  colorScheme: "dark",
};

// Annonce les animations avant le premier rendu (évite un flash), sauf si l'utilisateur
// demande moins de mouvement. Filet de sécurité : si le JS des animations n'a pas pris
// la main après 2,5 s, tout redevient visible.
const motionBoot = `(function(){var d=document.documentElement;if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('js-motion');setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.remove('js-motion')},2500)})()`;

export default async function LocaleLayout({ children, params }: Props & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale satisfies Locale} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBoot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
