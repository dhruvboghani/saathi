export type RateType =
  | "gold_24k"
  | "gold_22k"
  | "silver"
  | "petrol"
  | "diesel"
  | "cng";

export interface CityRow {
  id: string;
  name: string;
  state: string;
  slug: string;
}

export interface RateRow {
  id: string;
  city_id: string;
  type: RateType;
  value: number;
  unit: string;
  source: string;
  fetched_at: string;
}

export interface RateDailyRow {
  city_id: string;
  type: RateType;
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface SchemeRow {
  id: string;
  slug: string;
  state: string;
  title_en: string;
  title_gu: string;
  title_hi: string;
  summary: string;
  benefits: string;
  documents: string[];
  apply_url: string;
  source_url: string;
  last_verified_at: string;
  status: "active" | "retired" | "draft";
}

export interface SchemeRuleRow {
  scheme_id: string;
  min_age: number | null;
  max_age: number | null;
  income_limit: number | null;
  occupations: string[];
  categories: string[];
  gender: "any" | "female" | "male" | "other" | null;
  state: string;
}

export interface DocumentQuestion {
  key: string;
  label: string;
  type: "text" | "textarea" | "number";
  required: boolean;
}

export interface DocumentTemplateRow {
  id: string;
  type: string;
  questions: DocumentQuestion[];
  body_template: string;
  language: "en" | "gu" | "hi";
  is_premium: boolean;
}

export interface ProfileRow {
  user_id: string;
  name: string | null;
  address: string | null;
  state: string | null;
  age: number | null;
  income_band: string | null;
  occupation: string | null;
  category: string | null;
  updated_at: string;
}
