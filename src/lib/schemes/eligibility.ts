import type { SchemeRow, SchemeRuleRow } from "@/lib/supabase/types";

export interface EligibilityInput {
  age?: number;
  income?: number;
  occupation?: string;
  category?: string;
  gender?: "any" | "female" | "male" | "other";
  state?: string;
}

export interface SchemeWithRule extends SchemeRow {
  rule: SchemeRuleRow | null;
}

export interface EligibilityMatch {
  scheme: SchemeWithRule;
  status: "likely_eligible";
  reasons: string[];
}

/**
 * Deterministic eligibility check computed strictly in code from scheme_rules.
 * Never uses AI to guess eligibility; always labels matches as "likely_eligible".
 */
export function evaluateSchemeEligibility(
  schemes: SchemeWithRule[],
  input: EligibilityInput
): EligibilityMatch[] {
  const matches: EligibilityMatch[] = [];

  for (const scheme of schemes) {
    if (scheme.status !== "active") continue;
    const r = scheme.rule;
    if (!r) continue;

    // State check: central schemes apply everywhere; state schemes must match user state
    if (
      input.state &&
      input.state !== "central" &&
      r.state !== "central" &&
      r.state.toLowerCase() !== input.state.toLowerCase()
    ) {
      continue;
    }

    // Age check
    if (typeof input.age === "number") {
      if (r.min_age !== null && input.age < r.min_age) continue;
      if (r.max_age !== null && input.age > r.max_age) continue;
    }

    // Income check
    if (typeof input.income === "number" && r.income_limit !== null) {
      if (input.income > Number(r.income_limit)) continue;
    }

    // Occupation check
    if (
      input.occupation &&
      r.occupations.length > 0 &&
      !r.occupations.includes(input.occupation)
    ) {
      continue;
    }

    // Category check
    if (
      input.category &&
      r.categories.length > 0 &&
      !r.categories.includes(input.category)
    ) {
      continue;
    }

    // Gender check
    if (
      input.gender &&
      input.gender !== "any" &&
      r.gender &&
      r.gender !== "any" &&
      r.gender !== input.gender
    ) {
      continue;
    }

    const reasons: string[] = [];
    if (r.state === "central") reasons.push("All-India central scheme");
    else reasons.push(`Available in ${r.state}`);
    if (r.income_limit !== null) {
      reasons.push(`Income within ₹${Number(r.income_limit).toLocaleString("en-IN")}`);
    }

    matches.push({
      scheme,
      status: "likely_eligible",
      reasons,
    });
  }

  return matches;
}
