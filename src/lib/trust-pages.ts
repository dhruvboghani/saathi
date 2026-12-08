export interface TrustPageContent {
  slug: string;
  title: string;
  quickAnswer: string;
  sections: Array<{ heading: string; body: string }>;
}

export const TRUST_PAGES: Record<string, TrustPageContent> = {
  about: {
    slug: "about",
    title: "About Sathi",
    quickAnswer:
      "Sathi is an independent public-utility website for Indian citizens offering daily city rates, deterministic scheme eligibility checks, and citizen document templates in English, Gujarati, and Hindi.",
    sections: [
      {
        heading: "What Sathi does",
        body: "Sathi brings three everyday tasks into one fast website: checking gold and fuel prices by city, checking which government schemes you likely qualify for, and drafting citizen paperwork such as RTI applications and rent agreements.",
      },
      {
        heading: "Why we built it",
        body: "Most citizen portals are slow on budget phones and full of confusing jargon. Sathi is built to load quickly on slow mobile networks and work without popups.",
      },
    ],
  },
  "editorial-policy": {
    slug: "editorial-policy",
    title: "Editorial & Verification Policy",
    quickAnswer:
      "Every government scheme on Sathi is checked against its official government portal, linked to a primary source URL, and marked with a verification date.",
    sections: [
      {
        heading: "How we verify schemes",
        body: "Eligibility is computed deterministically in code from published rules (age, income cap, occupation, category, state). AI is never used to guess whether a citizen qualifies.",
      },
      {
        heading: "Sources and updates",
        body: "Each scheme page displays its last verified date, named editorial desk, primary source URL, and change log. Sample or development rate data is always labelled as sample.",
      },
    ],
  },
  corrections: {
    slug: "corrections",
    title: "Corrections Policy",
    quickAnswer:
      "If you spot an outdated scheme rule, broken official link, or incorrect city rate, contact us and we update the record with a visible change log note.",
    sections: [
      {
        heading: "How to report an error",
        body: "Send the page URL, the incorrect figure or rule, and the official government notification or source link to our contact address.",
      },
    ],
  },
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    quickAnswer:
      "You can use daily rates and the scheme finder without signing up. Sathi does not log personal document answers or scheme inputs in analytics.",
    sections: [
      {
        heading: "Data we store",
        body: "If you create an account, your profile, saved drafts, and price alerts are stored in Supabase Postgres protected by Row-Level Security so only you can read or edit your records.",
      },
    ],
  },
  disclaimer: {
    slug: "disclaimer",
    title: "Disclaimer",
    quickAnswer:
      "Sathi is an independent informational tool, not a government website. Document templates are for general use and do not constitute legal advice.",
    sections: [
      {
        heading: "Rates & schemes",
        body: "Always confirm final bullion/fuel prices with your local dealer and verify final scheme eligibility on the official government portal before applying.",
      },
    ],
  },
  contact: {
    slug: "contact",
    title: "Contact Sathi",
    quickAnswer:
      "Reach the Sathi editorial and engineering team for scheme corrections, rate data partnerships, or account support.",
    sections: [
      {
        heading: "Email",
        body: "Write to hello@sathi.in for general queries or corrections@sathi.in for scheme and rate updates.",
      },
    ],
  },
};
