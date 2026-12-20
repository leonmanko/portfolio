import type { Metadata } from "next";
import { defaultLocale, getDictionary, siteUrl } from "@/lib/i18n";

// « / » est déjà redirigé vers « /fr » côté serveur : vercel.json (Vercel), public/_redirects (Cloudflare).
// Cette page sert de repli partout ailleurs (aperçu local de out/, autre hébergeur).
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: getDictionary(defaultLocale).meta.title,
  alternates: { canonical: `/${defaultLocale}` },
  robots: { index: false },
};

export default function RootRedirect() {
  const dict = getDictionary(defaultLocale);
  return (
    <main style={{ padding: 40, fontFamily: "system-ui, sans-serif" }}>
      <meta httpEquiv="refresh" content={`0;url=/${defaultLocale}`} />
      <a className="link" href={`/${defaultLocale}`}>
        {dict.a11y.redirect}
      </a>
    </main>
  );
}
