-- Sathi SAMPLE seed data (clearly marked source = 'sample_mock')
-- Safe to re-run (uses ON CONFLICT DO NOTHING / DO UPDATE)

insert into public.cities (name, state, slug) values
  ('Ahmedabad', 'gujarat', 'ahmedabad'),
  ('Surat', 'gujarat', 'surat'),
  ('Rajkot', 'gujarat', 'rajkot'),
  ('Vadodara', 'gujarat', 'vadodara'),
  ('Mumbai', 'maharashtra', 'mumbai'),
  ('Pune', 'maharashtra', 'pune'),
  ('Delhi', 'delhi', 'delhi'),
  ('Bengaluru', 'karnataka', 'bengaluru'),
  ('Jaipur', 'rajasthan', 'jaipur'),
  ('Chennai', 'tamil-nadu', 'chennai')
on conflict (slug) do nothing;

-- Latest sample rates per city
with city_base as (
  select id, slug,
    case slug
      when 'ahmedabad' then 74210
      when 'surat' then 74180
      when 'rajkot' then 74240
      when 'vadodara' then 74200
      when 'mumbai' then 74320
      when 'pune' then 74300
      when 'delhi' then 74150
      when 'bengaluru' then 74260
      when 'jaipur' then 74190
      else 74350
    end as g24,
    case slug
      when 'mumbai' then 103.50
      when 'bengaluru' then 102.86
      when 'jaipur' then 104.72
      when 'chennai' then 100.80
      else 94.65
    end as petrol_val,
    case slug
      when 'delhi' then 87.67
      when 'chennai' then 92.39
      else 90.32
    end as diesel_val
  from public.cities
)
insert into public.rates (city_id, type, value, unit, source, fetched_at)
select id, 'gold_24k', g24, '10g', 'sample_mock', now() from city_base
union all
select id, 'gold_22k', round(g24 * 0.9167), '10g', 'sample_mock', now() from city_base
union all
select id, 'silver', g24 + 18190, '1kg', 'sample_mock', now() from city_base
union all
select id, 'petrol', petrol_val, '1L', 'sample_mock', now() from city_base
union all
select id, 'diesel', diesel_val, '1L', 'sample_mock', now() from city_base
union all
select id, 'cng', 76.25, '1kg', 'sample_mock', now() from city_base;

-- 30-day pre-aggregated daily history (sample)
insert into public.rate_daily (city_id, type, date, open, high, low, close)
select
  c.id,
  t.type,
  (current_date - d.day_offset),
  round((t.base - 900 + d.day_offset * 30 + sin(d.day_offset * 1.1) * 120)::numeric, 2),
  round((t.base - 750 + d.day_offset * 30 + sin(d.day_offset * 1.1) * 120)::numeric, 2),
  round((t.base - 1020 + d.day_offset * 30 + sin(d.day_offset * 1.1) * 120)::numeric, 2),
  round((t.base - 880 + d.day_offset * 30 + sin(d.day_offset * 1.1) * 120)::numeric, 2)
from public.cities c
cross join (values
  ('gold_24k', 74210),
  ('gold_22k', 68020),
  ('silver', 92400),
  ('petrol', 94.50),
  ('diesel', 90.10),
  ('cng', 76.25)
) as t(type, base)
cross join generate_series(0, 29) as d(day_offset)
on conflict (city_id, type, date) do nothing;

-- Sample verified schemes + deterministic rules
insert into public.schemes (
  slug, state, title_en, title_gu, title_hi, summary, benefits, documents, apply_url, source_url, last_verified_at, status
) values
(
  'pm-kisan-samman-nidhi',
  'central',
  'PM Kisan Samman Nidhi',
  'પીએમ કિસાન સન્માન નિધિ',
  'पीएम किसान सम्मान निधि',
  'Direct income support of ₹6,000 per year in three equal instalments for landholding farmer families.',
  '₹6,000 per year transferred directly to your Aadhaar-linked bank account.',
  array['Aadhaar Card', 'Landholding record (7/12 or Khatauni)', 'Bank passbook'],
  'https://pmkisan.gov.in/',
  'https://pmkisan.gov.in/',
  '2026-12-01T00:00:00Z',
  'active'
),
(
  'ayushman-bharat-pmjay',
  'central',
  'Ayushman Bharat PM-JAY',
  'આયુષ્માન ભારત PM-JAY',
  'आयुष्मान भारत PM-JAY',
  'Cashless secondary and tertiary hospitalisation cover up to ₹5 lakh per family per year.',
  'Up to ₹5,00,000 per family per year at empanelled public and private hospitals.',
  array['Aadhaar Card', 'Ration Card', 'PM-JAY e-card'],
  'https://beneficiary.nha.gov.in/',
  'https://nha.gov.in/PM-JAY',
  '2026-12-01T00:00:00Z',
  'active'
),
(
  'pradhan-mantri-mudra-yojana',
  'central',
  'Pradhan Mantri Mudra Yojana',
  'પ્રધાનમંત્રી મુદ્રા યોજના',
  'प्रधानमंत्री मुद्रा योजना',
  'Collateral-free business loans up to ₹10 lakh for micro and small non-farm enterprises.',
  'Shishu (up to ₹50,000), Kishore (up to ₹5 lakh), and Tarun (up to ₹10 lakh) loans.',
  array['Aadhaar Card', 'PAN Card', 'Business address proof', 'Bank statement'],
  'https://www.udyamimitra.in/',
  'https://www.mudra.org.in/',
  '2026-12-01T00:00:00Z',
  'active'
),
(
  'post-matric-scholarship',
  'central',
  'Post-Matric Scholarship Scheme',
  'પોસ્ટ-મેટ્રિક શિષ્યવૃત્તિ યોજના',
  'पोस्ट-मैट्रिक छात्रवृत्ति योजना',
  'Tuition fee and maintenance allowance for students studying after Class 10 from eligible income groups.',
  'Full or partial tuition reimbursement plus monthly maintenance allowance.',
  array['Aadhaar Card', 'Income Certificate', 'Previous Marksheet', 'Bonafide Certificate'],
  'https://scholarships.gov.in/',
  'https://scholarships.gov.in/',
  '2026-12-01T00:00:00Z',
  'active'
),
(
  'pm-jan-dhan-yojana',
  'central',
  'PM Jan Dhan Yojana',
  'પીએમ જન ધન યોજના',
  'पीएम जन धन योजना',
  'Zero-balance basic savings bank account with RuPay debit card and ₹2 lakh accident cover.',
  'Zero minimum balance account, ₹2 lakh accident insurance, and Direct Benefit Transfer access.',
  array['Aadhaar Card', 'Passport-size photograph'],
  'https://pmjdy.gov.in/',
  'https://pmjdy.gov.in/',
  '2026-12-01T00:00:00Z',
  'active'
),
(
  'mukhyamantri-mahila-utkarsh-yojana',
  'gujarat',
  'Mukhyamantri Mahila Utkarsh Yojana',
  'મુખ્યમંત્રી મહિલા ઉત્કર્ષ યોજના',
  'मुख्यमंत्री महिला उत्कर्ष योजना',
  'Zero-interest loan support for women self-help groups in Gujarat to start small businesses.',
  'Interest-free group loan up to ₹1,00,000 per joint liability group.',
  array['Aadhaar Card', 'Gujarat Residence Proof', 'SHG Group Registration'],
  'https://mmuy.gujarat.gov.in/',
  'https://mmuy.gujarat.gov.in/',
  '2026-12-01T00:00:00Z',
  'active'
)
on conflict (state, slug) do nothing;

insert into public.scheme_rules (scheme_id, min_age, max_age, income_limit, occupations, categories, gender, state)
select id, 18, null, null, array['farmer'], array['general','obc','sc','st','ews'], 'any', 'central'
from public.schemes where slug = 'pm-kisan-samman-nidhi'
on conflict (scheme_id) do nothing;

insert into public.scheme_rules (scheme_id, min_age, max_age, income_limit, occupations, categories, gender, state)
select id, 0, null, 300000, array['farmer','worker','self_employed','homemaker','senior','student'], array['general','obc','sc','st','ews'], 'any', 'central'
from public.schemes where slug = 'ayushman-bharat-pmjay'
on conflict (scheme_id) do nothing;

insert into public.scheme_rules (scheme_id, min_age, max_age, income_limit, occupations, categories, gender, state)
select id, 18, 65, null, array['worker','self_employed','woman'], array['general','obc','sc','st','ews'], 'any', 'central'
from public.schemes where slug = 'pradhan-mantri-mudra-yojana'
on conflict (scheme_id) do nothing;

insert into public.scheme_rules (scheme_id, min_age, max_age, income_limit, occupations, categories, gender, state)
select id, 15, 35, 800000, array['student'], array['obc','sc','st','ews'], 'any', 'central'
from public.schemes where slug = 'post-matric-scholarship'
on conflict (scheme_id) do nothing;

insert into public.scheme_rules (scheme_id, min_age, max_age, income_limit, occupations, categories, gender, state)
select id, 10, null, null, array['farmer','worker','self_employed','homemaker','senior','student','salaried'], array['general','obc','sc','st','ews'], 'any', 'central'
from public.schemes where slug = 'pm-jan-dhan-yojana'
on conflict (scheme_id) do nothing;

insert into public.scheme_rules (scheme_id, min_age, max_age, income_limit, occupations, categories, gender, state)
select id, 18, 59, null, array['woman','self_employed','homemaker'], array['general','obc','sc','st','ews'], 'female', 'gujarat'
from public.schemes where slug = 'mukhyamantri-mahila-utkarsh-yojana'
on conflict (scheme_id) do nothing;

-- Sample document templates
insert into public.document_templates (type, language, is_premium, questions, body_template) values
(
  'rti',
  'en',
  false,
  '[
    {"key":"applicant_name","label":"Your full name","type":"text","required":true},
    {"key":"applicant_address","label":"Your full postal address","type":"text","required":true},
    {"key":"department","label":"Public authority / department","type":"text","required":true},
    {"key":"city","label":"City / District","type":"text","required":true},
    {"key":"subject","label":"Short subject","type":"text","required":true},
    {"key":"details","label":"Information requested (numbered points)","type":"textarea","required":true}
  ]'::jsonb,
  'To,\nThe Public Information Officer (PIO),\n{{department}}, {{city}}\n\nSubject: Application under Section 6(1) of the Right to Information Act, 2005 — {{subject}}\n\nSir / Madam,\n\nI, {{applicant_name}}, resident of {{applicant_address}}, request the following information under the Right to Information Act, 2005:\n\n{{details}}\n\nI am enclosing the prescribed application fee. Kindly provide the information within 30 days as mandated by Section 7(1) of the Act.\n\nYours faithfully,\n{{applicant_name}}\n{{city}}'
),
(
  'rent-agreement',
  'en',
  true,
  '[
    {"key":"landlord_name","label":"Landlord full name","type":"text","required":true},
    {"key":"tenant_name","label":"Tenant full name","type":"text","required":true},
    {"key":"property_address","label":"Rented property address","type":"text","required":true},
    {"key":"city","label":"City","type":"text","required":true},
    {"key":"monthly_rent","label":"Monthly rent (₹)","type":"number","required":true},
    {"key":"deposit","label":"Security deposit (₹)","type":"number","required":true}
  ]'::jsonb,
  'RESIDENTIAL RENT AGREEMENT (11 MONTHS)\n\nThis Rent Agreement is executed at {{city}} between {{landlord_name}} (Landlord) and {{tenant_name}} (Tenant) for the residential premises situated at {{property_address}}.\n\n1. Term: 11 months.\n2. Monthly Rent: ₹{{monthly_rent}} payable on or before the 5th of each month.\n3. Security Deposit: ₹{{deposit}} refundable at the time of vacating the premises.\n\nSigned by Landlord ({{landlord_name}}) and Tenant ({{tenant_name}}).'
),
(
  'consumer-complaint',
  'en',
  false,
  '[
    {"key":"complainant_name","label":"Your full name","type":"text","required":true},
    {"key":"city","label":"Your city","type":"text","required":true},
    {"key":"seller_name","label":"Seller / Company name","type":"text","required":true},
    {"key":"product_name","label":"Product or service","type":"text","required":true},
    {"key":"amount","label":"Amount paid (₹)","type":"number","required":true},
    {"key":"issue","label":"Describe the defect or refusal","type":"textarea","required":true}
  ]'::jsonb,
  'LEGAL NOTICE / CONSUMER COMPLAINT\n\nFrom: {{complainant_name}}, {{city}}\nTo: {{seller_name}}\n\nSubject: Complaint regarding defective {{product_name}} worth ₹{{amount}}\n\nSir / Madam,\n\nI purchased {{product_name}} from you for ₹{{amount}}. {{issue}}\n\nI request a full refund or replacement within 15 days, failing which I shall file a formal complaint before the District Consumer Disputes Redressal Commission.\n\nSincerely,\n{{complainant_name}}'
),
(
  'affidavit',
  'en',
  false,
  '[
    {"key":"deponent_name","label":"Your full name","type":"text","required":true},
    {"key":"parent_name","label":"Father / Mother / Spouse name","type":"text","required":true},
    {"key":"city","label":"City & State","type":"text","required":true},
    {"key":"statement","label":"Statement of facts","type":"textarea","required":true}
  ]'::jsonb,
  'SELF-DECLARATION AFFIDAVIT\n\nI, {{deponent_name}}, S/o / D/o / W/o {{parent_name}}, resident of {{city}}, do hereby solemnly affirm and declare as under:\n\n{{statement}}\n\nI declare that the above facts are true and correct to the best of my knowledge and belief.\n\nDeponent: {{deponent_name}}'
)
on conflict (type, language) do nothing;
