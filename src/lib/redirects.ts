export type RouteHasRule =
  | { type: "host"; key?: undefined; value: string }
  | { type: "header"; key: string; value?: string }
  | { type: "cookie"; key: string; value?: string }
  | { type: "query"; key: string; value?: string };

export interface RedirectRule {
  source: string;
  destination: string;
  permanent: true;
  has?: RouteHasRule[];
}

/**
 * Renamed city slugs -> canonical city slugs (one-hop 308 permanent redirects).
 */
export const CITY_SLUG_REDIRECTS: Readonly<Record<string, string>> = {
  bombay: "mumbai",
  madras: "chennai",
  calcutta: "kolkata",
  bangalore: "bengaluru",
  baroda: "vadodara",
  poona: "pune",
  trivandrum: "thiruvananthapuram",
};

/**
 * Retired/renamed scheme slugs -> canonical scheme slugs (one-hop 308 permanent redirects).
 */
export const SCHEME_SLUG_REDIRECTS: ReadonlyArray<{
  state: string;
  oldSlug: string;
  newSlug: string;
}> = [
  {
    state: "central",
    oldSlug: "pmay-urban",
    newSlug: "pradhan-mantri-awas-yojana",
  },
  {
    state: "central",
    oldSlug: "kisan-samman",
    newSlug: "pm-kisan-samman-nidhi",
  },
  {
    state: "gujarat",
    oldSlug: "ma-amrutam",
    newSlug: "pmjay-ma-yojana",
  },
];

const SUPPORTED_LOCALES = ["en", "gu", "hi"] as const;
const RATE_TYPES = ["gold", "silver", "petrol", "diesel", "cng"] as const;

export function buildRedirectRules(): RedirectRule[] {
  const rules: RedirectRule[] = [];

  // www -> apex canonical host
  rules.push({
    source: "/:path*",
    has: [{ type: "host", value: "www.sathi.dhruvboghani.com" }],
    destination: "https://sathi.dhruvboghani.com/:path*",
    permanent: true,
  });

  // http -> https when behind proxy
  rules.push({
    source: "/:path*",
    has: [{ type: "header", key: "x-forwarded-proto", value: "http" }],
    destination: "https://sathi.dhruvboghani.com/:path*",
    permanent: true,
  });

  // Renamed city slugs across all locales and rate types (always 1 hop)
  for (const locale of SUPPORTED_LOCALES) {
    for (const rateType of RATE_TYPES) {
      for (const [oldCity, newCity] of Object.entries(CITY_SLUG_REDIRECTS)) {
        rules.push({
          source: `/${locale}/rates/${rateType}/${oldCity}`,
          destination: `/${locale}/rates/${rateType}/${newCity}`,
          permanent: true,
        });
      }
    }

    // Old scheme slugs -> new scheme slugs
    for (const entry of SCHEME_SLUG_REDIRECTS) {
      rules.push({
        source: `/${locale}/schemes/${entry.state}/${entry.oldSlug}`,
        destination: `/${locale}/schemes/${entry.state}/${entry.newSlug}`,
        permanent: true,
      });
    }
  }

  // Bare paths without locale prefix -> default /en/... (1-hop)
  for (const base of [
    "rates",
    "schemes",
    "documents",
    "account",
    "about",
    "editorial-policy",
    "corrections",
    "privacy",
    "disclaimer",
    "contact",
  ]) {
    rules.push({
      source: `/${base}`,
      destination: `/en/${base}`,
      permanent: true,
    });
    if (base === "rates" || base === "schemes" || base === "documents") {
      rules.push({
        source: `/${base}/:path*`,
        destination: `/en/${base}/:path*`,
        permanent: true,
      });
    }
  }

  return rules;
}
