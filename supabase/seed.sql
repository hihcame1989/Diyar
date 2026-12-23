-- ============================================================================
-- Rise Real Estate — Seed Data (SQL)
-- Seeds amenities, 10 top global locations, 12 verified agents, and 60
-- architectural properties across apartments, houses, villas, and land.
-- Run after 001_initial_schema.sql in Supabase SQL Editor.
-- ============================================================================

insert into public.amenities (code, label, icon) values
  ('wifi', 'Fiber Wi-Fi', 'wifi'),
  ('pool', 'Private Pool', 'waves'),
  ('parking', 'Garage Parking', 'car'),
  ('ac', 'Climate Control', 'wind'),
  ('gym', 'Fitness Studio', 'dumbbell'),
  ('garden', 'Walled Garden', 'trees'),
  ('terrace', 'Sea Terrace', 'sun'),
  ('concierge', '24h Concierge', 'shield')
on conflict (code) do nothing;

insert into public.locations (city, country, lat, lng, description) values
  ('Dubai', 'United Arab Emirates', 25.2048, 55.2708, 'Waterfront penthouses and sculptural towers above the Gulf.'),
  ('Istanbul', 'Turkey', 41.0082, 28.9784, 'Historic Bosphorus terraces bathed in late afternoon light.'),
  ('London', 'United Kingdom', 51.5072, -0.1276, 'Restored limestone townhouses and private garden squares.'),
  ('New York', 'United States', 40.7128, -74.0060, 'Sunlit Tribeca lofts and quiet pre-war residences.'),
  ('Paris', 'France', 48.8566, 2.3522, 'Haussmannian apartments with tall French balcony doors.'),
  ('Algiers', 'Algeria', 36.7538, 3.0588, 'Whitewashed coastal villas overlooking the Mediterranean bay.'),
  ('Mallorca', 'Spain', 39.5696, 2.6502, 'Dry-stone fincas perched above quiet turquoise coves.'),
  ('Lisbon', 'Portugal', 38.7223, -9.1393, 'Hillside river-view flats in pale limestone and cedar.'),
  ('Rome', 'Italy', 41.9028, 12.4964, 'Travertine courtyard homes tucked near quiet piazzas.'),
  ('Marrakech', 'Morocco', 31.6295, -7.9811, 'Tadelakt riads and olive-framed desert sanctuaries.')
on conflict (city) do nothing;

insert into public.agents (full_name, title, city, email, phone, rating_avg, review_count, listing_count) values
  ('Layla Haddad', 'Managing Partner', 'Dubai', 'layla@riserealestate.io', '+971 4 019 4410', 4.95, 42, 8),
  ('Karim Benali', 'Mediterranean Advisor', 'Algiers', 'karim@riserealestate.io', '+213 21 044 820', 4.90, 31, 6),
  ('Eleanor Vance', 'Prime Residential Director', 'London', 'eleanor@riserealestate.io', '+44 20 7946 0321', 4.92, 38, 7),
  ('Emre Kaya', 'Bosphorus Specialist', 'Istanbul', 'emre@riserealestate.io', '+90 212 001 7742', 4.86, 27, 6),
  ('Camille Laurent', 'Heritage Estates Lead', 'Paris', 'camille@riserealestate.io', '+33 1 40 20 55 12', 4.94, 45, 7),
  ('Marcus Sterling', 'Loft & Penthouse Broker', 'New York', 'marcus@riserealestate.io', '+1 212 555 0194', 4.88, 34, 6),
  ('Sofia Morales', 'Coastal Land Curator', 'Mallorca', 'sofia@riserealestate.io', '+34 971 004 128', 4.97, 51, 5),
  ('Henrique Costa', 'Architectural Advisor', 'Lisbon', 'henrique@riserealestate.io', '+351 21 012 9981', 4.85, 22, 4),
  ('Chiara Bellini', 'Courtyard Homes Specialist', 'Rome', 'chiara@riserealestate.io', '+39 06 5550 8821', 4.91, 29, 4),
  ('Youssef Mansour', 'Villa Portfolio Lead', 'Marrakech', 'youssef@riserealestate.io', '+212 524 001 445', 4.89, 25, 3),
  ('Hannah Lind', 'Client Relocation Lead', 'London', 'hannah@riserealestate.io', '+44 20 7946 0910', 4.87, 19, 2),
  ('Nadia Ziani', 'Commercial & Land Advisor', 'Algiers', 'nadia@riserealestate.io', '+213 21 044 912', 4.84, 18, 2);

-- Generate 60 architectural properties deterministically
insert into public.properties (
  agent_id, title, slug, description, property_type, listing_category,
  price, price_period, address, city, country, lat, lng,
  bedrooms, bathrooms, area_sqm, status, is_featured, rating_avg, review_count
)
select
  a.id,
  (case (gs % 4)
    when 0 then 'Wings Residence ' || gs
    when 1 then 'Limestone House ' || gs
    when 2 then 'Olive Grove Villa ' || gs
    else 'Terraced Coastal Plot ' || gs
  end),
  'rise-property-' || gs,
  'Sunlit architectural property curated by Rise Real Estate with honed stone finishes, quiet sightlines, and generous natural light throughout.',
  (case
    when gs <= 25 then 'apartment'
    when gs <= 40 then 'house'
    when gs <= 50 then 'villa'
    else 'land'
  end),
  (case when gs % 3 = 0 then 'sale' else 'rent' end),
  (case
    when gs <= 25 then 240 + (gs * 18)
    when gs <= 40 then 420 + (gs * 25)
    when gs <= 50 then 880 + (gs * 40)
    else 210000 + (gs * 12000)
  end),
  (case when gs > 50 then 'sale' when gs % 3 = 0 then 'sale' else 'month' end),
  (gs * 4) || ' Rue des Oliviers',
  l.city,
  l.country,
  l.lat + (((gs % 7) - 3) * 0.008),
  l.lng + (((gs % 5) - 2) * 0.009),
  (case when gs > 50 then 0 else (gs % 4) + 1 end),
  (case when gs > 50 then 0 else (gs % 3) + 1 end),
  (case when gs > 50 then 1200 + (gs * 40) else 68 + (gs * 4) end),
  'active',
  (gs <= 10),
  round((4.5 + ((gs % 5) * 0.1))::numeric, 2),
  4 + (gs % 12)
from generate_series(1, 60) as gs
join lateral (
  select * from public.locations offset ((gs - 1) % 10) limit 1
) l on true
join lateral (
  select * from public.agents offset ((gs - 1) % 12) limit 1
) a on true
on conflict (slug) do nothing;
