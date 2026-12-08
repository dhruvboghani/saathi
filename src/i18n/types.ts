export type Locale = "en" | "gu" | "hi";

export const LOCALES: readonly Locale[] = ["en", "gu", "hi"] as const;
export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(value: string): value is Locale {
  return value === "en" || value === "gu" || value === "hi";
}

export interface Dictionary {
  meta: {
    siteName: string;
    homeTitle: string;
    homeDescription: string;
  };
  nav: {
    rates: string;
    schemes: string;
    documents: string;
    cities: string;
    account: string;
    openSathi: string;
    skipToContent: string;
    languageLabel: string;
  };
  hero: {
    headline: string;
    lead: string;
    tryIt: string;
    howItWorks: string;
  };
  console: {
    tabs: {
      rates: string;
      schemes: string;
      documents: string;
    };
    rates: {
      cityLabel: string;
      gold24kSub: string;
      todayChange: string;
      sparkNote: string;
      gold22k: string;
      silver: string;
      petrol: string;
      diesel: string;
      converterLabel: string;
      amountLabel: string;
      unitLabel: string;
      units: {
        gram: string;
        tola: string;
        kg: string;
      };
    };
    schemes: {
      ageLabel: string;
      incomeLabel: string;
      incomeBands: string[];
      occupationLabel: string;
      occupations: {
        farmer: string;
        woman: string;
        student: string;
        worker: string;
      };
      stateLabel: string;
      likelyBadge: string;
      countSuffix: string;
    };
    documents: {
      nameLabel: string;
      cityLabel: string;
      freeLabel: string;
      premiumLabel: string;
      openFull: string;
    };
  };
  believed: {
    heading: string;
    items: Array<{ title: string; body: string }>;
  };
  how: {
    heading: string;
    subheading: string;
    steps: Array<{ num: string; title: string; body: string }>;
  };
  citiesSection: {
    heading: string;
    subheading: string;
    cityCol: string;
    goldCol: string;
    silverCol: string;
    petrolCol: string;
    dieselCol: string;
  };
  speaks: {
    heading: string;
  };
  closing: {
    heading: string;
    cta: string;
  };
  footer: {
    note: string;
    about: string;
    editorial: string;
    corrections: string;
    privacy: string;
    disclaimer: string;
    contact: string;
  };
}
