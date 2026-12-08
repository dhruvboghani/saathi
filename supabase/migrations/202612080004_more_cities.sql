-- Add 20 more Indian cities across states & UTs + initial rates & 30-day history
insert into public.cities (name, state, slug) values
  ('Hyderabad', 'telangana', 'hyderabad'),
  ('Kolkata', 'west-bengal', 'kolkata'),
  ('Lucknow', 'uttar-pradesh', 'lucknow'),
  ('Kanpur', 'uttar-pradesh', 'kanpur'),
  ('Noida', 'uttar-pradesh', 'noida'),
  ('Indore', 'madhya-pradesh', 'indore'),
  ('Bhopal', 'madhya-pradesh', 'bhopal'),
  ('Kochi', 'kerala', 'kochi'),
  ('Thiruvananthapuram', 'kerala', 'thiruvananthapuram'),
  ('Chandigarh', 'chandigarh', 'chandigarh'),
  ('Ludhiana', 'punjab', 'ludhiana'),
  ('Gurugram', 'haryana', 'gurugram'),
  ('Patna', 'bihar', 'patna'),
  ('Bhubaneswar', 'odisha', 'bhubaneswar'),
  ('Guwahati', 'assam', 'guwahati'),
  ('Ranchi', 'jharkhand', 'ranchi'),
  ('Raipur', 'chhattisgarh', 'raipur'),
  ('Dehradun', 'uttarakhand', 'dehradun'),
  ('Panaji', 'goa', 'panaji'),
  ('Srinagar', 'jammu-kashmir', 'srinagar')
on conflict (slug) do nothing;

insert into public.rates (city_id, type, value, unit, source, fetched_at)
select id, 'gold_24k', 131100, '10g', 'sample_mock', now() from public.cities
where slug in ('hyderabad','kolkata','lucknow','kanpur','noida','indore','bhopal','kochi','thiruvananthapuram','chandigarh','ludhiana','gurugram','patna','bhubaneswar','guwahati','ranchi','raipur','dehradun','panaji','srinagar')
on conflict do nothing;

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
  ('gold_24k', 131100),
  ('gold_22k', 120180),
  ('silver', 149000),
  ('petrol', 99.50),
  ('diesel', 90.20),
  ('cng', 82.00)
) as t(type, base)
cross join generate_series(0, 29) as d(day_offset)
where c.slug in ('hyderabad','kolkata','lucknow','kanpur','noida','indore','bhopal','kochi','thiruvananthapuram','chandigarh','ludhiana','gurugram','patna','bhubaneswar','guwahati','ranchi','raipur','dehradun','panaji','srinagar')
on conflict (city_id, type, date) do nothing;
