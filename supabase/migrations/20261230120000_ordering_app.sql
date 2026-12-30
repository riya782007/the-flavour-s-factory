-- The Flavour's Factory: ordering, loyalty and WhatsApp tables.
-- The app connects server-side with DATABASE_URL. RLS is ON with no policies, so the public
-- anon/publishable key can read or write nothing; only the server's DB role can.

create table if not exists menu_categories (
  id text primary key,
  name text not null,
  emoji text not null default '',
  sort int not null default 0
);

create table if not exists menu_items (
  id text primary key,
  category_id text not null references menu_categories(id),
  sort int not null default 0,
  data jsonb not null,               -- full MenuItem (name, price_paise, options, diet...)
  updated_at timestamptz not null default now()
);

create table if not exists offers (
  id text primary key,
  code text not null unique,
  data jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists settings (
  id int primary key check (id = 1),
  data jsonb not null
);

create table if not exists customers (
  phone text primary key check (phone ~ '^\+91[6-9][0-9]{9}$'),
  referral_code text not null unique,
  points_balance int not null default 0 check (points_balance >= 0),
  lifetime_points int not null default 0,
  last_order_at timestamptz,
  wa_opt_in boolean not null default false,
  data jsonb not null,               -- name, birthday, preferences, consent source/time
  created_at timestamptz not null default now()
);
create index if not exists customers_last_order_idx on customers (last_order_at);

-- Append-only: never update or delete rows; reverse with a negative row.
create table if not exists points_ledger (
  id uuid primary key default gen_random_uuid(),
  phone text not null references customers(phone),
  delta int not null,
  reason text not null check (reason in ('earn','redeem','bonus','reverse','referral','birthday')),
  ref_id text,
  created_at timestamptz not null default now()
);
create index if not exists points_ledger_phone_idx on points_ledger (phone, created_at desc);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  token int not null,
  token_day date not null,
  status text not null check (status in ('placed','accepted','preparing','ready','completed','cancelled')),
  payment_status text not null check (payment_status in ('unpaid','pending','paid','refunded','failed')),
  customer_phone text,
  razorpay_order_id text unique,
  total_paise int not null check (total_paise >= 0),
  data jsonb not null,               -- lines, totals, mode, table, notes
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (token_day, token)
);
create index if not exists orders_created_idx on orders (created_at desc);
create index if not exists orders_customer_idx on orders (customer_phone, created_at desc);
create index if not exists orders_status_idx on orders (status) where status in ('placed','accepted','preparing','ready');

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  provider_id text,
  status text not null,
  data jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists messages_provider_idx on messages (provider_id);

create table if not exists otp_codes (
  phone text primary key,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts int not null default 0
);

alter table menu_categories enable row level security;
alter table menu_items enable row level security;
alter table offers enable row level security;
alter table settings enable row level security;
alter table customers enable row level security;
alter table points_ledger enable row level security;
alter table orders enable row level security;
alter table messages enable row level security;
alter table otp_codes enable row level security;
