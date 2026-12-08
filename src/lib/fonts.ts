import {
  Archivo,
  Big_Shoulders,
  Hind_Vadodara,
  Noto_Sans_Devanagari,
} from "next/font/google";
import type { Locale } from "@/i18n/types";

export const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-display",
  preload: true,
});

export const bigShoulders = Big_Shoulders({
  weight: ["700", "800"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-meter",
  preload: true,
});

export const hindLatin = Hind_Vadodara({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body",
  preload: true,
});

export const hindGujarati = Hind_Vadodara({
  weight: ["400", "500", "600"],
  subsets: ["gujarati", "latin"],
  display: "swap",
  variable: "--font-body",
  preload: true,
});

export const notoDevanagari = Noto_Sans_Devanagari({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["devanagari", "latin"],
  display: "swap",
  variable: "--font-body",
  preload: true,
});

export function getFontVariables(locale: Locale): string {
  const shared = `${archivo.variable} ${bigShoulders.variable}`;
  if (locale === "gu") {
    return `${shared} ${hindGujarati.variable}`;
  }
  if (locale === "hi") {
    return `${shared} ${notoDevanagari.variable}`;
  }
  return `${shared} ${hindLatin.variable}`;
}
