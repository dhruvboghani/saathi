-- Sathi initial database schema with RLS
-- Public read-only tables: cities, rates, rate_daily, schemes, scheme_rules, document_templates
-- User-owned tables: profiles, drafts, alerts, subscriptions

create extension if not exists "pgcrypto";

-- 1. CITIES
create table if not exists public.cities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  state text not null,
  slug text not null unique
);

create index if not exists idx_cities_slug on public.cities (slug);
create index if not exists idx_cities_state on public.cities (state);

-- 2. RATES (raw/latest points)
create table if not exists public.rates (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete cascade,
  type text not null check (type in ('gold_24k', 'gold_22k', 'silver', 'petrol', 'diesel', 'cng')),
  value numeric(12, 2) not null,
  unit text not null,
  source text not null,
  fetched_at timestamptz not null default now()
);

create index if not exists idx_rates_city_type_time
  on public.rates (city_id, type, fetched_at desc);

-- 3. RATE_DAILY (pre-aggregated OHLC by cron job)
create table if not exists public.rate_daily (
  city_id uuid not null references public.cities(id) on delete cascade,
  type text not null check (type in ('gold_24k', 'gold_22k', 'silver', 'petrol', 'diesel', 'cng')),
  date date not null,
  open numeric(12, 2) not null,
  high numeric(12, 2) not null,
  low numeric(12, 2) not null,
  close numeric(12, 2) not null,
  primary key (city_id, type, date)
);

create index if not exists idx_rate_daily_city_type_date
  on public.rate_daily (city_id, type, date desc);

-- 4. SCHEMES
create table if not exists public.schemes (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  state text not null,
  title_en text not null,
  title_gu text not null,
  title_hi text not null,
  summary text not null,
  benefits text not null,
  documents text[] not null default '{}',
  apply_url text not null,
  source_url text not null,
  last_verified_at timestamptz not null default now(),
  status text not null default 'active' check (status in ('active', 'retired', 'draft')),
  unique (state, slug)
);

create index if not exists idx_schemes_slug on public.schemes (slug);
create index if not exists idx_schemes_state on public.schemes (state);

-- 5. SCHEME_RULES (deterministic eligibility rules)
create table if not exists public.scheme_rules (
  scheme_id uuid primary key references public.schemes(id) on delete cascade,
  min_age integer,
  max_age integer,
  income_limit numeric(14, 2),
  occupations text[] not null default '{}',
  categories text[] not null default '{}',
  gender text check (gender in ('any', 'female', 'male', 'other')),
  state text not null default 'central'
);

create index if not exists idx_scheme_rules_state on public.scheme_rules (state);

-- 6. DOCUMENT_TEMPLATES
create table if not exists public.document_templates (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  questions jsonb not null default '[]'::jsonb,
  body_template text not null,
  language text not null default 'en' check (language in ('en', 'gu', 'hi')),
  is_premium boolean not null default false,
  unique (type, language)
);

-- 7. PROFILES
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text,
  address text,
  state text,
  age integer check (age is null or (age >= 0 and age <= 120)),
  income_band text,
  occupation text,
  category text,
  updated_at timestamptz not null default now()
);

-- 8. DRAFTS
create table if not exists public.drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  template_id uuid not null references public.document_templates(id) on delete restrict,
  answers jsonb not null default '{}'::jsonb,
  output text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_drafts_user_created on public.drafts (user_id, created_at desc);

-- 9. ALERTS
create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  city_id uuid not null references public.cities(id) on delete cascade,
  type text not null check (type in ('gold_24k', 'gold_22k', 'silver', 'petrol', 'diesel', 'cng')),
  threshold numeric(12, 2) not null,
  channel text not null default 'email' check (channel in ('email', 'whatsapp')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_alerts_active on public.alerts (active, city_id, type);

-- 10. SUBSCRIPTIONS
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'monthly', 'per_doc')),
  razorpay_ids jsonb not null default '{}'::jsonb,
  status text not null default 'inactive' check (status in ('active', 'inactive', 'cancelled', 'past_due')),
  renews_at timestamptz
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table public.cities enable row level security;
alter table public.rates enable row level security;
alter table public.rate_daily enable row level security;
alter table public.schemes enable row level security;
alter table public.scheme_rules enable row level security;
alter table public.document_templates enable row level security;
alter table public.profiles enable row level security;
alter table public.drafts enable row level security;
alter table public.alerts enable row level security;
alter table public.subscriptions enable row level security;

-- Public tables: read-only for everyone
create policy "Public read cities" on public.cities for select using (true);
create policy "Public read rates" on public.rates for select using (true);
create policy "Public read rate_daily" on public.rate_daily for select using (true);
create policy "Public read schemes" on public.schemes for select using (true);
create policy "Public read scheme_rules" on public.scheme_rules for select using (true);
create policy "Public read document_templates" on public.document_templates for select using (true);

-- User-owned tables: users read/write only their own rows
create policy "Users select own profile" on public.profiles
  for select using (auth.uid() = user_id);
create policy "Users insert own profile" on public.profiles
  for insert with check (auth.uid() = user_id);
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users select own drafts" on public.drafts
  for select using (auth.uid() = user_id);
create policy "Users insert own drafts" on public.drafts
  for insert with check (auth.uid() = user_id);
create policy "Users delete own drafts" on public.drafts
  for delete using (auth.uid() = user_id);

create policy "Users select own alerts" on public.alerts
  for select using (auth.uid() = user_id);
create policy "Users insert own alerts" on public.alerts
  for insert with check (auth.uid() = user_id);
create policy "Users update own alerts" on public.alerts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own alerts" on public.alerts
  for delete using (auth.uid() = user_id);

create policy "Users select own subscription" on public.subscriptions
  for select using (auth.uid() = user_id);
create policy "Users insert own subscription" on public.subscriptions
  for insert with check (auth.uid() = user_id);
create policy "Users update own subscription" on public.subscriptions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
