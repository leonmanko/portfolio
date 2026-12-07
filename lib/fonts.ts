import { Instrument_Serif, JetBrains_Mono, Space_Grotesk, Unbounded } from "next/font/google";

// Uniquement les graisses de DESIGN.md § 3, auto-hébergées au build.
export const unbounded = Unbounded({ subsets: ["latin"], weight: "800", display: "swap", variable: "--font-unbounded" });
export const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-instrument",
});
export const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500"], display: "swap", variable: "--font-grotesk" });
export const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-jetbrains",
  preload: false,
});

export const fontVariables = [unbounded.variable, instrument.variable, grotesk.variable, jetbrains.variable].join(" ");
