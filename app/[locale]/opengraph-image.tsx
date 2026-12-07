import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getDictionary, isLocale, locales } from "@/lib/i18n";

// Image de partage 1200 × 630, générée au build pour chaque langue (DESIGN.md § 12).
export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Léon Manko Mwamba";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const font = (file: string) => readFile(join(process.cwd(), "assets/og-fonts", file));

export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "fr");
  const { hero, footer } = dict;
  const [unbounded, serif, serifItalic] = await Promise.all([
    font("unbounded-800.woff"),
    font("instrument-serif-regular.woff"),
    font("instrument-serif-italic.woff"),
  ]);

  const line = (l: (typeof hero.slogan)["line1"]) => (
    <div style={{ display: "flex" }}>
      {/* le moteur de rendu supprime l'espace en fin de bloc : espace insécable */}
      <span>{l.before.replace(/ $/, " ")}</span>
      <span style={{ fontStyle: "italic", color: "#3B7BFF" }}>{l.accent}</span>
      <span>{l.after}</span>
    </div>
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#04060B",
          color: "#F2F4F8",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "Unbounded",
            fontSize: 150,
            lineHeight: 0.9,
            letterSpacing: "-0.045em",
          }}
        >
          <span>{hero.firstName.toLocaleUpperCase("fr")}</span>
          <span>{hero.lastName.toLocaleUpperCase("fr")}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Instrument Serif", fontSize: 58, lineHeight: 1.04 }}>
            {line(hero.slogan.line1)}
            {line(hero.slogan.line2)}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: "Instrument Serif", fontSize: 30, color: "#A3ACBF" }}>
            <div style={{ width: 12, height: 12, background: "#E39462" }} />
            {footer.place}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Unbounded", data: unbounded, weight: 800, style: "normal" },
        { name: "Instrument Serif", data: serif, weight: 400, style: "normal" },
        { name: "Instrument Serif", data: serifItalic, weight: 400, style: "italic" },
      ],
    },
  );
}
