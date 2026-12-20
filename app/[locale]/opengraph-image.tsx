import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getDictionary, isLocale, locales } from "@/lib/i18n";

// Image de partage 1200 × 630, générée au build pour chaque langue.
export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Léon Manko Mwamba";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

// Le moteur de rendu ne lit pas les variables CSS : mêmes couleurs que app/tokens.css, en hexadécimal.
const C = { paper: "#DEE3E6", ink: "#0B1626", white: "#F8FAFB", orange: "#F57A1F", green: "#0A6B3C", blue: "#1B4DC4", brown: "#653A26" };
const WIRES: [string, string][] = [
  [C.white, C.orange], [C.orange, C.orange], [C.white, C.green], [C.blue, C.blue],
  [C.white, C.blue], [C.green, C.green], [C.white, C.brown], [C.brown, C.brown],
];

const font = (file: string) => readFile(join(process.cwd(), "assets/og-fonts", file));

export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { hero, footer } = getDictionary(isLocale(locale) ? locale : "fr");
  const [antonio, sofia] = await Promise.all([font("antonio-700.ttf"), font("sofia-600.ttf")]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: C.paper, color: C.ink, fontFamily: "Antonio" }}>
        <div style={{ display: "flex", padding: "8px 56px 0", fontSize: 236, lineHeight: 1.1, letterSpacing: "-0.01em" }}>
          {`${hero.firstName} ${hero.lastName}`}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", padding: "0 56px 28px", fontSize: 50, lineHeight: 1.15 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span>{hero.slogan.line1}</span>
            <span>{hero.slogan.line2}</span>
          </div>
          <span style={{ fontFamily: "Sofia Sans", fontSize: 30 }}>{footer.place}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {WIRES.map(([wire, stripe], i) => (
            <div key={i} style={{ height: 22, background: wire, borderBottom: `6px solid ${stripe}` }} />
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Antonio", data: antonio, weight: 700, style: "normal" },
        { name: "Sofia Sans", data: sofia, weight: 600, style: "normal" },
      ],
    },
  );
}
