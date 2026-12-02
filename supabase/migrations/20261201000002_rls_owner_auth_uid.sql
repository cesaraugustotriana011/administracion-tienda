-- Migracion 2: Refuerzo estricto de RLS por auth.uid() en todas las tablas y Storage
-- Agrega columna de propiedad owner_id (default auth.uid()) en tablas que solo tenian store_id
-- y agrega updated_at para resolucion de conflictos last-write-wins.

-- 1. Columnas de propiedad (owner_id) y updated_at en las 9 tablas operativas
alter table public.suppliers
  add column if not exists owner_id uuid default auth.uid() references auth.users(id);
create index if not exists suppliers_owner_idx on public.suppliers (owner_id, store_id);

alter table public.products
  add column if not exists owner_id uuid default auth.uid() references auth.users(id);
create index if not exists products_owner_idx on public.products (owner_id, store_id);

alter table public.customers
  add column if not exists owner_id uuid default auth.uid() references auth.users(id);
create index if not exists customers_owner_idx on public.customers (owner_id, store_id);

alter table public.sales
  add column if not exists owner_id uuid default auth.uid() references auth.users(id),
  add column if not exists updated_at timestamptz not null default now();
create index if not exists sales_owner_idx on public.sales (owner_id, store_id);

alter table public.credit_payments
  add column if not exists owner_id uuid default auth.uid() references auth.users(id),
  add column if not exists updated_at timestamptz not null default now();
create index if not exists credit_payments_owner_idx on public.credit_payments (owner_id, store_id);

alter table public.purchases
  add column if not exists owner_id uuid default auth.uid() references auth.users(id),
  add column if not exists updated_at timestamptz not null default now();
create index if not exists purchases_owner_idx on public.purchases (owner_id, store_id);

alter table public.purchase_orders
  add column if not exists owner_id uuid default auth.uid() references auth.users(id),
  add column if not exists updated_at timestamptz not null default now();
create index if not exists purchase_orders_owner_idx on public.purchase_orders (owner_id, store_id);

alter table public.inventory_movements
  add column if not exists owner_id uuid default auth.uid() references auth.users(id),
  add column if not exists updated_at timestamptz not null default now();
create index if not exists inventory_movements_owner_idx on public.inventory_movements (owner_id, store_id);

alter table public.price_history
  add column if not exists owner_id uuid default auth.uid() references auth.users(id),
  add column if not exists updated_at timestamptz not null default now();
create index if not exists price_history_owner_idx on public.price_history (owner_id, store_id);

-- Tabla para sincronizar perfiles locales (solo hashes SHA-256 + sal, nunca texto plano)
create table if not exists public.local_users (
  id text primary key,
  store_id text not null references public.stores(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id),
  username text not null,
  password_hash text default '',
  salt text default '',
  name text not null,
  role text not null check (role in ('admin', 'ventas')),
  phone text default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists local_users_owner_idx on public.local_users (owner_id, store_id);

-- 2. Activar RLS explicitamente en TODAS las tablas
alter table public.stores enable row level security;
alter table public.store_members enable row level security;
alter table public.suppliers enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.sales enable row level security;
alter table public.credit_payments enable row level security;
alter table public.purchases enable row level security;
alter table public.purchase_orders enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.price_history enable row level security;
alter table public.local_users enable row level security;

-- 3. Policies por auth.uid() y columna de propiedad en cada tabla
alter policy stores_select on public.stores
  using (owner_user_id is null or owner_user_id = (select auth.uid()));

alter policy stores_claim_owner on public.stores
  using (owner_user_id is null)
  with check (owner_user_id = (select auth.uid()));

alter policy stores_admin_write on public.stores
  using (owner_user_id = (select auth.uid()))
  with check (owner_user_id = (select auth.uid()));

alter policy store_members_select on public.store_members
  using (user_id = (select auth.uid()));

alter policy store_members_insert on public.store_members
  with check (user_id = (select auth.uid()));

create policy store_members_owner_update on public.store_members
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy store_members_owner_delete on public.store_members
  for delete to authenticated
  using (user_id = (select auth.uid()));

alter policy suppliers_admin_all on public.suppliers
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

alter policy products_select on public.products
  using (owner_id = (select auth.uid()));

alter policy products_admin_insert on public.products
  with check (owner_id = (select auth.uid()));

alter policy products_member_update on public.products
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy products_owner_delete on public.products
  for delete to authenticated
  using (owner_id = (select auth.uid()));

alter policy customers_member_all on public.customers
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

alter policy sales_member_all on public.sales
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

alter policy credit_payments_member_all on public.credit_payments
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

alter policy purchases_admin_all on public.purchases
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

alter policy purchase_orders_admin_all on public.purchase_orders
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

alter policy inventory_movements_admin_all on public.inventory_movements
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

alter policy price_history_admin_all on public.price_history
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy local_users_owner_all on public.local_users
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- 4. Policies de Storage (purchase-documents) limitadas al propietario autenticado (auth.uid())
alter policy purchase_docs_admin_select on storage.objects
  using (bucket_id = 'purchase-documents' and owner = (select auth.uid()));

alter policy purchase_docs_admin_insert on storage.objects
  with check (bucket_id = 'purchase-documents' and (owner = (select auth.uid()) or owner is null));

alter policy purchase_docs_admin_update on storage.objects
  using (bucket_id = 'purchase-documents' and owner = (select auth.uid()))
  with check (bucket_id = 'purchase-documents' and owner = (select auth.uid()));

create policy purchase_docs_owner_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'purchase-documents' and owner = (select auth.uid()));
