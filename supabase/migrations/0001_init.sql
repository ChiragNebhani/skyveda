-- SkyVeda (kpx-core) schema v1 — test project.
-- Catalog tables are public-read; every user table is owner-only via RLS.
-- Users sign in anonymously on first launch (no login friction); the same auth.uid()
-- can later be linked to phone/email without losing data.

create extension if not exists pgcrypto;

-- ───────────────────────── Catalog ─────────────────────────
create table if not exists public.astrologers (
  id               text primary key,
  name             text not null,
  photo            text,                    -- bundled image key or https URL
  skills           text[] not null default '{}',
  languages        text[] not null default '{}',
  experience_years int  not null,
  chat_price       int  not null,           -- ₹ per minute
  call_price       int  not null,
  offer_price      int,                     -- first-session offer, ₹/min
  rating           numeric(2,1) not null,
  reviews          int  not null default 0,
  accuracy         int,                     -- % of journal predictions marked true
  consultations    int  not null default 0,
  is_online        boolean not null default true,
  is_busy          boolean not null default false,
  badge            text,                    -- top | celebrity | rising | new
  city             text,
  bio              text,
  sort             int  not null default 0,
  active           boolean not null default true,
  created_at       timestamptz not null default now()
);

create table if not exists public.products (
  id          text primary key,
  name        text not null,
  category    text not null,               -- rudraksha | bracelets | malas | gemstones | crystals | yantras | idols | samagri | reports
  subtitle    text,
  description text,
  benefits    text[] not null default '{}',
  planet      text,
  price       int not null,
  mrp         int not null,
  rating      numeric(2,1) not null default 4.6,
  reviews     int not null default 0,
  image       text,
  badge       text,
  digital     boolean not null default false,
  stock       int not null default 100,
  sort        int not null default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.pujas (
  id           text primary key,
  kind         text not null check (kind in ('puja', 'chadhava')),
  title        text not null,
  deity        text,
  temple       text not null,
  city         text not null,
  benefit      text not null,
  description  text,
  event_date   date,
  image        text,
  packages     jsonb not null default '[]',
  participants int not null default 0,
  sort         int not null default 0,
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);

-- ───────────────────────── User data ─────────────────────────
create table if not exists public.profiles (
  id            uuid primary key references auth.users on delete cascade,
  name          text not null,
  gender        text,
  birth_date    date not null,
  birth_time    time,
  time_unknown  boolean not null default false,
  place_name    text not null,
  place_region  text,
  lat           double precision not null,
  lon           double precision not null,
  tz            text not null,
  language      text not null default 'en',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.kundlis (           -- saved charts for family & friends
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users on delete cascade,
  name         text not null,
  relation     text,
  gender       text,
  birth_date   date not null,
  birth_time   time,
  time_unknown boolean not null default false,
  place_name   text not null,
  lat          double precision not null,
  lon          double precision not null,
  tz           text not null,
  created_at   timestamptz not null default now()
);

create table if not exists public.wallet_transactions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  amount     int  not null,                -- credit > 0, debit < 0 (₹)
  kind       text not null,                -- bonus | recharge | chat | call | ai_call | order | puja | refund
  label      text not null,
  ref        text,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users on delete cascade,
  kind           text not null default 'store',   -- store | puja | chadhava
  items          jsonb not null,
  subtotal       int not null,
  discount       int not null default 0,
  total          int not null,
  payment_method text not null,
  status         text not null default 'placed',
  address        jsonb,
  created_at     timestamptz not null default now()
);

create table if not exists public.consultations (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users on delete cascade,
  astrologer_id text references public.astrologers,   -- null = Veda (AI)
  mode          text not null check (mode in ('chat', 'call', 'ai_chat', 'ai_call')),
  duration_sec  int not null default 0,
  amount        int not null default 0,
  rating        int check (rating between 1 and 5),
  refunded      boolean not null default false,
  started_at    timestamptz not null default now(),
  ended_at      timestamptz
);

create table if not exists public.chat_messages (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  thread     text not null,                -- 'veda' or an astrologer id
  role       text not null check (role in ('user', 'model')),
  text       text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.predictions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users on delete cascade,
  source        text not null,             -- veda | expert
  astrologer_id text,
  text          text not null,
  status        text not null default 'pending' check (status in ('pending', 'came_true', 'did_not')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists wallet_tx_user_idx on public.wallet_transactions (user_id, created_at desc);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
create index if not exists chat_user_thread_idx on public.chat_messages (user_id, thread, created_at);
create index if not exists consult_user_idx on public.consultations (user_id, started_at desc);

create or replace view public.wallet_balances with (security_invoker = true) as
  select user_id, coalesce(sum(amount), 0)::int as balance
  from public.wallet_transactions group by user_id;

-- ───────────────────────── Row Level Security ─────────────────────────
alter table public.astrologers enable row level security;
alter table public.products enable row level security;
alter table public.pujas enable row level security;
alter table public.profiles enable row level security;
alter table public.kundlis enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.orders enable row level security;
alter table public.consultations enable row level security;
alter table public.chat_messages enable row level security;
alter table public.predictions enable row level security;

drop policy if exists "catalog read" on public.astrologers;
create policy "catalog read" on public.astrologers for select to anon, authenticated using (active);
drop policy if exists "catalog read" on public.products;
create policy "catalog read" on public.products for select to anon, authenticated using (active);
drop policy if exists "catalog read" on public.pujas;
create policy "catalog read" on public.pujas for select to anon, authenticated using (active);

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

do $$
declare t text;
begin
  foreach t in array array['kundlis', 'wallet_transactions', 'orders', 'consultations', 'chat_messages', 'predictions'] loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;

-- Data API access (new tables are not exposed automatically in this project).
grant usage on schema public to anon, authenticated;
grant select on public.astrologers, public.products, public.pujas to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.kundlis, public.wallet_transactions, public.orders,
  public.consultations, public.chat_messages, public.predictions to authenticated;
grant select on public.wallet_balances to authenticated;
