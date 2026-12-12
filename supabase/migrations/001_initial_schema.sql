-- TEEPRESSO Custom T-Shirt Designer - Initial Supabase Schema
-- Run this in Supabase SQL Editor -> New Query

-- 1. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  product_type text not null unique check (product_type in ('round-neck', 'polo')),
  base_price numeric(10,2) not null default 0 check (base_price >= 0),
  front_print_price numeric(10,2) not null default 50 check (front_print_price >= 0),
  back_print_price numeric(10,2) not null default 50 check (back_print_price >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Product Colors
create table if not exists public.product_colors (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete cascade,
  color_name text not null,
  hex_code text not null,
  enabled boolean not null default true
);

-- 3. Product Sizes
create table if not exists public.product_sizes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete cascade,
  size_name text not null check (size_name in ('XS', 'S', 'M', 'L', 'XL', 'XXL'))
);

-- 4. Saved Customer Designs
create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  product_id uuid references public.products(id) on delete set null,
  design_data jsonb not null,
  front_preview text,
  back_preview text,
  created_at timestamptz not null default now()
);

-- 5. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  phone text not null,
  email text,
  shipping_address text,
  notes text,
  total_amount numeric(10,2) not null default 0 check (total_amount >= 0),
  order_status text not null default 'pending' check (order_status in ('pending', 'confirmed', 'printing', 'shipped', 'delivered', 'cancelled')),
  design_data jsonb,
  front_preview_url text,
  back_preview_url text,
  front_print_file_url text,
  back_print_file_url text,
  created_at timestamptz not null default now()
);

-- 6. Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  color_name text not null,
  color_hex text not null,
  size_name text not null,
  quantity integer not null default 1 check (quantity > 0),
  print_side text not null check (print_side in ('front', 'back', 'both')),
  unit_price numeric(10,2) not null check (unit_price >= 0)
);

-- Indexes
create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_orders_status on public.orders(order_status);
create index if not exists idx_order_items_order_id on public.order_items(order_id);

-- Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.product_colors enable row level security;
alter table public.product_sizes enable row level security;
alter table public.designs enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Public read access for active catalog
create policy "Public can read active products" on public.products
  for select using (active = true);

create policy "Public can read product colors" on public.product_colors
  for select using (enabled = true);

create policy "Public can read product sizes" on public.product_sizes
  for select using (true);

-- Customers can insert orders (guest or authenticated)
create policy "Anyone can create an order" on public.orders
  for insert with check (true);

create policy "Anyone can create order items" on public.order_items
  for insert with check (true);

-- Authenticated users can view their own orders & designs
create policy "Users can view own orders" on public.orders
  for select using (auth.uid() = user_id);

create policy "Users can manage own designs" on public.designs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Storage Buckets (private by default)
insert into storage.buckets (id, name, public) values
  ('customer-artwork', 'customer-artwork', false),
  ('design-previews', 'design-previews', false),
  ('print-files', 'print-files', false),
  ('product-mockups', 'product-mockups', true)
on conflict (id) do nothing;
