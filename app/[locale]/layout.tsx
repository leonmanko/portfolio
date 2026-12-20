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
    icons: { icon: { url: "/favicon.svg", type: "image/svg+xml" }, apple: "/apple-touch-icon.png" },
    formatDetection: { telephone: false, email: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#DEE3E6",
  colorScheme: "light",
};

// Annonce l'animation des fils avant le premier rendu (évite un flash). Filet de sécurité :
// si components/Reveal.tsx n'a pas pris la main après 2,5 s, tous les fils sont en place.
const motionBoot = `(function(){var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!d.classList.contains('js-ready'))d.classList.remove('js')},2500)})()`;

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
