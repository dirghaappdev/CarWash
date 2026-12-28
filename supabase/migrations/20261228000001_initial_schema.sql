-- Namaste Auto Station (@namaste.auto.station)
-- Phase 1 MVP Schema + Future-Ready EMS Feature Gate
-- Follows Supabase & Postgres Best Practices:
--   * bigint identity PKs (UUID for auth.users profiles)
--   * text, timestamptz, numeric(10,2)
--   * explicit indexes on all FK & RLS columns
--   * RLS enabled on every public table; private helper for role checks

create schema if not exists private;

-- 1. Enums
do $$ begin
  create type public.user_role as enum ('customer', 'bay_staff', 'manager', 'owner');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.vehicle_category as enum ('car', 'bike');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.wash_stage as enum (
    'queued',
    'dusting_vacuum',
    'pressure_spray',
    'foam_wash',
    'drying_bay',
    'final_inspection',
    'completed',
    'cancelled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.booking_source as enum ('web', 'mobile', 'walk_in');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.wallet_tx_type as enum (
    'prebook_cashback',
    'coin_redemption',
    'rating_bonus',
    'referral_bonus',
    'seasonal_bonus',
    'free_wash_reward',
    'owner_adjustment'
  );
exception when duplicate_object then null; end $$;

-- 2. Profiles & 6-Digit PIN RBAC
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text not null unique,
  full_name text not null,
  role public.user_role not null default 'customer',
  pin_hash text,
  pin_updated_at timestamptz,
  referral_code text unique,
  referred_by uuid references public.profiles(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_phone_idx on public.profiles (phone);
create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_referred_by_idx on public.profiles (referred_by);

-- Private helper to read calling user's role safely without RLS recursion
create or replace function private.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid());
$$;

revoke execute on function private.current_user_role() from public, anon, authenticated;
grant execute on function private.current_user_role() to authenticated;

-- 3. Station & Bays
create table if not exists public.stations (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name_en text not null,
  name_mr text not null,
  instagram_handle text not null default '@namaste.auto.station',
  whatsapp_number text not null,
  is_open boolean not null default true,
  open_time time not null default '08:00',
  close_time time not null default '21:00',
  created_at timestamptz not null default now()
);

create table if not exists public.bays (
  id bigint generated always as identity primary key,
  station_id bigint not null references public.stations(id) on delete cascade,
  code text not null,
  name_mr text not null,
  supported_category public.vehicle_category not null default 'car',
  is_active boolean not null default true,
  unique (station_id, code)
);

create index if not exists bays_station_id_idx on public.bays (station_id);

-- 4. My Garage (Customer Vehicles — Car & Bike Segregation)
create table if not exists public.vehicles (
  id bigint generated always as identity primary key,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  category public.vehicle_category not null,
  vehicle_type text not null check (
    vehicle_type in ('hatchback', 'sedan', 'suv', 'muv', 'commuter_bike', 'sports_bike')
  ),
  brand text not null,
  model text not null,
  plate_number text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists vehicles_owner_id_idx on public.vehicles (owner_id);
create index if not exists vehicles_category_idx on public.vehicles (category);

-- 5. Wash Services & Pre-Book Coins
create table if not exists public.services (
  id bigint generated always as identity primary key,
  slug text not null unique,
  category public.vehicle_category not null,
  name_en text not null,
  name_mr text not null,
  description_mr text not null,
  includes_outer boolean not null default true,
  includes_inner boolean not null default false,
  includes_underbody boolean not null default false,
  base_price numeric(10,2) not null check (base_price >= 0),
  prebook_coins integer not null default 20 check (prebook_coins >= 0),
  duration_mins integer not null default 25 check (duration_mins > 0),
  is_active boolean not null default true,
  sort_order integer not null default 0
);

-- 6. Separate Membership Plans (Outer / Inner / Underbody)
create table if not exists public.membership_plans (
  id bigint generated always as identity primary key,
  slug text not null unique,
  category public.vehicle_category not null,
  name_en text not null,
  name_mr text not null,
  duration_days integer not null check (duration_days > 0),
  washes_included integer not null check (washes_included > 0),
  includes_outer boolean not null default true,
  includes_inner boolean not null default true,
  includes_underbody boolean not null default false,
  price numeric(10,2) not null check (price >= 0),
  discount_badge_mr text,
  is_active boolean not null default true
);

create table if not exists public.customer_memberships (
  id bigint generated always as identity primary key,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  plan_id bigint not null references public.membership_plans(id) on delete restrict,
  remaining_washes integer not null check (remaining_washes >= 0),
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  status text not null default 'active' check (status in ('active', 'expired', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists customer_memberships_customer_id_idx on public.customer_memberships (customer_id);
create index if not exists customer_memberships_plan_id_idx on public.customer_memberships (plan_id);

-- 7. Bookings, Walk-In Tokens & 5-Stage Wash Pipeline
create table if not exists public.bookings (
  id bigint generated always as identity primary key,
  station_id bigint not null references public.stations(id) on delete restrict,
  customer_id uuid not null references public.profiles(id) on delete restrict,
  vehicle_id bigint references public.vehicles(id) on delete set null,
  service_id bigint not null references public.services(id) on delete restrict,
  bay_id bigint references public.bays(id) on delete set null,
  vehicle_category public.vehicle_category not null,
  vehicle_type text not null,
  source public.booking_source not null default 'web',
  token_number integer not null,
  booking_date date not null default current_date,
  scheduled_at timestamptz not null default now(),
  stage public.wash_stage not null default 'queued',
  base_price numeric(10,2) not null check (base_price >= 0),
  coins_redeemed integer not null default 0 check (coins_redeemed >= 0),
  coins_earned integer not null default 0 check (coins_earned >= 0),
  final_payable numeric(10,2) not null check (final_payable >= 0),
  before_photo_url text,
  after_photo_url text,
  notes text,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists bookings_customer_id_idx on public.bookings (customer_id);
create index if not exists bookings_station_date_idx on public.bookings (station_id, booking_date, stage);
create index if not exists bookings_service_id_idx on public.bookings (service_id);
create index if not exists bookings_bay_id_idx on public.bookings (bay_id);
create index if not exists bookings_vehicle_id_idx on public.bookings (vehicle_id);

create table if not exists public.wash_stage_logs (
  id bigint generated always as identity primary key,
  booking_id bigint not null references public.bookings(id) on delete cascade,
  stage public.wash_stage not null,
  staff_id uuid references public.profiles(id) on delete set null,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  notes text
);

create index if not exists wash_stage_logs_booking_id_idx on public.wash_stage_logs (booking_id);
create index if not exists wash_stage_logs_staff_id_idx on public.wash_stage_logs (staff_id);

-- 8. Namaste Wallet & Coins (1 Coin = ₹1)
create table if not exists public.wallet_accounts (
  customer_id uuid primary key references public.profiles(id) on delete cascade,
  coins_balance integer not null default 0 check (coins_balance >= 0),
  lifetime_coins_earned integer not null default 0 check (lifetime_coins_earned >= 0),
  completed_washes_count integer not null default 0 check (completed_washes_count >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.wallet_transactions (
  id bigint generated always as identity primary key,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  booking_id bigint references public.bookings(id) on delete set null,
  tx_type public.wallet_tx_type not null,
  coins_delta integer not null,
  description_mr text not null,
  created_at timestamptz not null default now()
);

create index if not exists wallet_transactions_customer_id_idx on public.wallet_transactions (customer_id, created_at desc);
create index if not exists wallet_transactions_booking_id_idx on public.wallet_transactions (booking_id);

-- 9. Service Ratings & Smart Review Funnel (4-5★ -> Google, 1-3★ -> Owner Alert)
create table if not exists public.service_reviews (
  id bigint generated always as identity primary key,
  booking_id bigint not null unique references public.bookings(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text,
  google_review_prompted boolean not null default false,
  owner_private_alerted boolean not null default false,
  bonus_coins_awarded integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists service_reviews_customer_id_idx on public.service_reviews (customer_id);

-- 10. Car & Bike Accessories Shop + Reservations
create table if not exists public.accessories (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name_en text not null,
  name_mr text not null,
  category_tag text not null,
  compatible_vehicle_types text[] not null default '{}',
  price numeric(10,2) not null check (price >= 0),
  coins_cashback integer not null default 0 check (coins_cashback >= 0),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  image_url text,
  is_active boolean not null default true
);

create table if not exists public.accessory_reservations (
  id bigint generated always as identity primary key,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  accessory_id bigint not null references public.accessories(id) on delete restrict,
  booking_id bigint references public.bookings(id) on delete set null,
  qty integer not null default 1 check (qty > 0),
  via_whatsapp boolean not null default false,
  status text not null default 'reserved' check (status in ('reserved', 'fulfilled', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists accessory_reservations_customer_id_idx on public.accessory_reservations (customer_id);
create index if not exists accessory_reservations_accessory_id_idx on public.accessory_reservations (accessory_id);
create index if not exists accessory_reservations_booking_id_idx on public.accessory_reservations (booking_id);

-- 11. Promotional Push Offers (Seasonal, Peak-Hour, Off-Peak 2X, Membership)
create table if not exists public.promotional_offers (
  id bigint generated always as identity primary key,
  title_mr text not null,
  message_mr text not null,
  offer_type text not null check (offer_type in ('prebook', 'seasonal', 'peak', 'off_peak_2x', 'membership')),
  bonus_coins integer not null default 0,
  target_segment text not null default 'all',
  is_active boolean not null default true,
  pushed_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists promotional_offers_created_by_idx on public.promotional_offers (created_by);

-- 12. Optional Paid Add-On Gate (EMS — Disabled by Default, Future-Ready Hook)
create table if not exists public.module_entitlements (
  module_key text primary key,
  is_enabled boolean not null default false,
  billing_note text not null default 'Optional Paid Add-on — Separate Charges Apply',
  activated_at timestamptz
);

insert into public.module_entitlements (module_key, is_enabled, billing_note)
values ('ems_payroll', false, 'स्वतंत्र पर्यायी अ‍ॅड-ऑन सुविधा (Optional Paid Add-on — वेगळे शुल्क लागू)')
on conflict (module_key) do nothing;

-- 13. Customer-Safe Live Queue View (Hides internal staff identity, security_invoker = true)
create or replace view public.live_queue_board
with (security_invoker = true)
as
select
  b.id,
  b.station_id,
  b.token_number,
  b.vehicle_category,
  b.vehicle_type,
  b.stage,
  b.scheduled_at,
  s.name_mr as service_name_mr,
  s.duration_mins
from public.bookings b
join public.services s on s.id = b.service_id
where b.booking_date = current_date
  and b.stage not in ('completed', 'cancelled');

-- 14. Enable RLS on EVERY public table
alter table public.profiles enable row level security;
alter table public.stations enable row level security;
alter table public.bays enable row level security;
alter table public.vehicles enable row level security;
alter table public.services enable row level security;
alter table public.membership_plans enable row level security;
alter table public.customer_memberships enable row level security;
alter table public.bookings enable row level security;
alter table public.wash_stage_logs enable row level security;
alter table public.wallet_accounts enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.service_reviews enable row level security;
alter table public.accessories enable row level security;
alter table public.accessory_reservations enable row level security;
alter table public.promotional_offers enable row level security;
alter table public.module_entitlements enable row level security;

-- Public catalog read policies
create policy "public_read_stations" on public.stations for select to anon, authenticated using (true);
create policy "public_read_bays" on public.bays for select to anon, authenticated using (is_active = true);
create policy "public_read_services" on public.services for select to anon, authenticated using (is_active = true);
create policy "public_read_memberships" on public.membership_plans for select to anon, authenticated using (is_active = true);
create policy "public_read_accessories" on public.accessories for select to anon, authenticated using (is_active = true);
create policy "public_read_offers" on public.promotional_offers for select to anon, authenticated using (is_active = true);
create policy "auth_read_entitlements" on public.module_entitlements for select to authenticated using (true);

-- Profiles: users read own; Manager/Owner read all; ONLY Owner updates roles
create policy "profiles_select_policy" on public.profiles
  for select to authenticated
  using (
    (select auth.uid()) = id
    or (select private.current_user_role()) in ('manager', 'owner')
  );

create policy "profiles_self_update_safe" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and role = (select private.current_user_role())
  );

create policy "profiles_owner_manage_all" on public.profiles
  for all to authenticated
  using ((select private.current_user_role()) = 'owner')
  with check ((select private.current_user_role()) = 'owner');

-- Vehicles (My Garage)
create policy "vehicles_owner_policy" on public.vehicles
  for all to authenticated
  using ((select auth.uid()) = owner_id or (select private.current_user_role()) in ('manager', 'owner'))
  with check ((select auth.uid()) = owner_id or (select private.current_user_role()) in ('manager', 'owner'));

-- Bookings: customers see/create own; Bay Staff / Manager / Owner see & update station bookings
create policy "bookings_select_policy" on public.bookings
  for select to authenticated
  using (
    (select auth.uid()) = customer_id
    or (select private.current_user_role()) in ('bay_staff', 'manager', 'owner')
  );

create policy "bookings_insert_policy" on public.bookings
  for insert to authenticated
  with check (
    (select auth.uid()) = customer_id
    or (select private.current_user_role()) in ('manager', 'owner')
  );

create policy "bookings_staff_update_policy" on public.bookings
  for update to authenticated
  using ((select private.current_user_role()) in ('bay_staff', 'manager', 'owner'))
  with check ((select private.current_user_role()) in ('bay_staff', 'manager', 'owner'));

-- Wash stage logs: internal staff accountability (NOT exposed to customers)
create policy "wash_logs_staff_only" on public.wash_stage_logs
  for all to authenticated
  using ((select private.current_user_role()) in ('bay_staff', 'manager', 'owner'))
  with check ((select private.current_user_role()) in ('bay_staff', 'manager', 'owner'));

-- Wallet & Transactions: read own or Owner
create policy "wallet_select_policy" on public.wallet_accounts
  for select to authenticated
  using ((select auth.uid()) = customer_id or (select private.current_user_role()) = 'owner');

create policy "wallet_tx_select_policy" on public.wallet_transactions
  for select to authenticated
  using ((select auth.uid()) = customer_id or (select private.current_user_role()) = 'owner');

-- Service Reviews: customer creates/reads own; Manager & Owner read all
create policy "reviews_select_policy" on public.service_reviews
  for select to authenticated
  using ((select auth.uid()) = customer_id or (select private.current_user_role()) in ('manager', 'owner'));

create policy "reviews_insert_own" on public.service_reviews
  for insert to authenticated
  with check ((select auth.uid()) = customer_id);

-- Customer Memberships & Accessory Reservations
create policy "cust_memberships_select" on public.customer_memberships
  for select to authenticated
  using ((select auth.uid()) = customer_id or (select private.current_user_role()) in ('manager', 'owner'));

create policy "acc_res_policy" on public.accessory_reservations
  for all to authenticated
  using ((select auth.uid()) = customer_id or (select private.current_user_role()) in ('manager', 'owner'))
  with check ((select auth.uid()) = customer_id or (select private.current_user_role()) in ('manager', 'owner'));

-- Owner manages offers & services
create policy "offers_owner_manage" on public.promotional_offers
  for all to authenticated
  using ((select private.current_user_role()) = 'owner')
  with check ((select private.current_user_role()) = 'owner');
