import type { Dictionary, Locale } from "./types";
import en from "./en.json";
import gu from "./gu.json";
import hi from "./hi.json";

const DICTIONARIES: Record<Locale, Dictionary> = {
  en,
  gu,
  hi,
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}

export { LOCALES, DEFAULT_LOCALE, isLocale } from "./types";
export type { Dictionary, Locale } from "./types";
