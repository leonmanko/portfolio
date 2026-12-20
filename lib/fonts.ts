import localFont from "next/font/local";

// Polices libres (SIL OFL, licences dans app/fonts/), hébergées avec le site : le build n'a pas besoin du réseau.
export const antonio = localFont({
  src: "../app/fonts/antonio-700.woff2",
  weight: "700",
  display: "swap",
  variable: "--font-antonio",
  adjustFontFallback: "Arial",
});
export const sofia = localFont({
  src: "../app/fonts/sofia-sans-var.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-sofia",
  adjustFontFallback: "Arial",
});

export const fontVariables = [antonio.variable, sofia.variable].join(" ");
