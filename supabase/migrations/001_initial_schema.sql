-- ============================================================================
-- Rise Real Estate — Initial Supabase PostgreSQL Migration
-- Includes UUID keys, indexes, RLS on every table, auth trigger,
-- rating aggregation trigger, and Storage buckets.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  avatar_url text,
  phone text,
  bio text default '',
  role text not null default 'buyer' check (role in ('buyer', 'seller', 'agent', 'admin')),
  location_label text,
  location_lat double precision,
  location_lng double precision,
  preferred_types text[] not null default '{}',
  onboarding_completed boolean not null default false,
  rating_avg numeric(3,2) not null default 0,
  review_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. TOP LOCATIONS
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  city text not null unique,
  country text not null,
  lat double precision not null,
  lng double precision not null,
  image_url text,
  description text default '',
  created_at timestamptz not null default now()
);

-- 3. AGENTS DIRECTORY
create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  full_name text not null,
  title text not null default 'Senior Estate Advisor',
  city text not null,
  avatar_url text,
  phone text,
  email text not null,
  rating_avg numeric(3,2) not null default 4.80,
  review_count integer not null default 0,
  listing_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. PROPERTIES
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  agent_id uuid references public.agents(id) on delete set null,
  title text not null,
  slug text unique,
  description text not null,
  property_type text not null check (property_type in ('apartment', 'house', 'villa', 'land')),
  listing_category text not null default 'rent' check (listing_category in ('rent', 'sale')),
  price numeric(12,2) not null check (price >= 0),
  price_period text not null default 'month' check (price_period in ('night', 'month', 'sale')),
  address text not null,
  city text not null,
  country text not null,
  lat double precision not null,
  lng double precision not null,
  bedrooms integer not null default 0,
  bathrooms integer not null default 0,
  area_sqm integer not null default 0,
  status text not null default 'active' check (status in ('active', 'sold', 'draft')),
  is_featured boolean not null default false,
  rating_avg numeric(3,2) not null default 0,
  review_count integer not null default 0,
  service_fee numeric(10,2) not null default 120,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_properties_price on public.properties(price);
create index if not exists idx_properties_city on public.properties(city);
create index if not exists idx_properties_type on public.properties(property_type);
create index if not exists idx_properties_lat_lng on public.properties(lat, lng);
create index if not exists idx_properties_status on public.properties(status);

-- 5. PROPERTY IMAGES
create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_property_images_pid on public.property_images(property_id, sort_order);

-- 6. AMENITIES & JUNCTION
create table if not exists public.amenities (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label text not null,
  icon text not null default 'sparkles'
);

create table if not exists public.property_amenities (
  property_id uuid not null references public.properties(id) on delete cascade,
  amenity_id uuid not null references public.amenities(id) on delete cascade,
  primary key (property_id, amenity_id)
);

-- 7. FAVORITES
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, property_id)
);
create index if not exists idx_favorites_user on public.favorites(user_id);

-- 8. REVIEWS
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now(),
  unique(property_id, user_id)
);
create index if not exists idx_reviews_property on public.reviews(property_id);

-- 9. CONVERSATIONS & MESSAGES (Realtime enabled)
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  agent_id uuid not null references public.agents(id) on delete cascade,
  property_id uuid references public.properties(id) on delete set null,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique(user_id, agent_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (length(body) > 0 and length(body) <= 2000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_messages_convo on public.messages(conversation_id, created_at);

-- 10. NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null default 'system' check (category in ('promo', 'booking', 'message', 'review', 'system')),
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_user on public.notifications(user_id, created_at desc);

-- 11. PAYMENT METHODS (Stripe tokens ONLY — never raw card numbers)
create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  stripe_payment_method_id text not null,
  brand text not null,
  last4 text not null check (length(last4) = 4),
  exp_month integer not null check (exp_month between 1 and 12),
  exp_year integer not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- 12. TRANSACTIONS
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete restrict,
  stripe_session_id text,
  payment_method_id uuid references public.payment_methods(id) on delete set null,
  period_label text not null,
  promo_code text,
  subtotal numeric(12,2) not null,
  discount numeric(12,2) not null default 0,
  service_fee numeric(10,2) not null default 0,
  total numeric(12,2) not null,
  status text not null default 'completed' check (status in ('pending', 'completed', 'refunded')),
  created_at timestamptz not null default now()
);

-- 13. SEARCH HISTORY
create table if not exists public.search_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  query text not null,
  created_at timestamptz not null default now()
);

-- 14. SUPPORT TICKETS
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  subject text not null,
  email text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Auto-create profile on auth.users signup (supports Google OAuth metadata)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (id) do update
    set full_name = excluded.full_name,
        avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep rating_avg and review_count synced on properties & agents
create or replace function public.refresh_property_rating()
returns trigger
language plpgsql
security definer
as $$
declare
  target_property uuid;
  target_agent uuid;
begin
  target_property := coalesce(new.property_id, old.property_id);

  update public.properties
  set rating_avg = coalesce((select round(avg(rating)::numeric, 2) from public.reviews where property_id = target_property), 0),
      review_count = (select count(*) from public.reviews where property_id = target_property)
  where id = target_property
  returning agent_id into target_agent;

  if target_agent is not null then
    update public.agents
    set rating_avg = coalesce((
          select round(avg(r.rating)::numeric, 2)
          from public.reviews r
          join public.properties p on p.id = r.property_id
          where p.agent_id = target_agent
        ), 0),
        review_count = (
          select count(*)
          from public.reviews r
          join public.properties p on p.id = r.property_id
          where p.agent_id = target_agent
        )
    where id = target_agent;
  end if;

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_refresh_property_rating on public.reviews;
create trigger trg_refresh_property_rating
  after insert or update or delete on public.reviews
  for each row execute function public.refresh_property_rating();

-- ============================================================================
-- ROW LEVEL SECURITY (Enabled on every table)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.locations enable row level security;
alter table public.agents enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.amenities enable row level security;
alter table public.property_amenities enable row level security;
alter table public.favorites enable row level security;
alter table public.reviews enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.payment_methods enable row level security;
alter table public.transactions enable row level security;
alter table public.search_history enable row level security;
alter table public.support_tickets enable row level security;

-- Public readable catalogs
create policy "Public read locations" on public.locations for select using (true);
create policy "Public read agents" on public.agents for select using (true);
create policy "Public read amenities" on public.amenities for select using (true);
create policy "Public read property_amenities" on public.property_amenities for select using (true);
create policy "Public read active properties" on public.properties for select using (status = 'active' or auth.uid() = owner_id);
create policy "Public read property_images" on public.property_images for select using (true);
create policy "Public read reviews" on public.reviews for select using (true);

-- Owner write policies on listings
create policy "Authenticated insert properties" on public.properties for insert with check (auth.uid() = owner_id);
create policy "Owner update properties" on public.properties for update using (auth.uid() = owner_id);
create policy "Owner delete properties" on public.properties for delete using (auth.uid() = owner_id);

-- Profiles
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

-- User-scoped private tables
create policy "Manage own favorites" on public.favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users write own reviews" on public.reviews for insert with check (auth.uid() = user_id);
create policy "Users update own reviews" on public.reviews for update using (auth.uid() = user_id);
create policy "Users delete own reviews" on public.reviews for delete using (auth.uid() = user_id);
create policy "Manage own conversations" on public.conversations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Read/write conversation messages" on public.messages for all using (
  exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid())
) with check (auth.uid() = sender_id);
create policy "Manage own notifications" on public.notifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Manage own payment_methods" on public.payment_methods for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Manage own transactions" on public.transactions for select using (auth.uid() = user_id);
create policy "Insert own transactions" on public.transactions for insert with check (auth.uid() = user_id);
create policy "Manage own search_history" on public.search_history for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Create support tickets" on public.support_tickets for insert with check (true);
create policy "Read own support tickets" on public.support_tickets for select using (auth.uid() = user_id);

-- ============================================================================
-- STORAGE BUCKETS
-- ============================================================================
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('property-images', 'property-images', true) on conflict (id) do nothing;

create policy "Public read avatars" on storage.objects for select using (bucket_id = 'avatars');
create policy "Owner write avatars" on storage.objects for insert with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "Public read property images" on storage.objects for select using (bucket_id = 'property-images');
create policy "Authenticated write property images" on storage.objects for insert with check (bucket_id = 'property-images' and auth.role() = 'authenticated');
