-- Migracion consolidada del Sistema de Administracion de Tienda (BRIAV32)
-- Aplicada en Supabase proyecto: uijaaahbftbjxfbqgrvp
create extension if not exists pgcrypto;

create table if not exists public.stores (
  id text primary key,
  name text not null,
  nit text default '',
  phone text default '',
  address text default '',
  city text default 'Colombia',
  currency text default '$',
  currency_code text default 'COP',
  ticket_footer text default '',
  tax_rate numeric(6,2) default 0,
  default_warehouse text default 'Tienda Principal',
  cost_update_mode text default 'last',
  owner_user_id uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists stores_owner_idx on public.stores (owner_user_id);

insert into public.stores (id, name, nit, phone, address, city, currency, currency_code, ticket_footer)
values (
  'briav32-main',
  'Tienda y Abarrotes BRIAV32',
  '800.130.432-1',
  '312 456 7890',
  'Base Militar Brigada de Aviación 32 (BRIAV32)',
  'Colombia',
  '$',
  'COP',
  '¡Gracias por su compra en la Tienda BRIAV32! Honor y Patria.'
)
on conflict (id) do nothing;

create table if not exists public.store_members (
  id uuid primary key default gen_random_uuid(),
  store_id text not null references public.stores(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'ventas')),
  display_name text default '',
  created_at timestamptz not null default now(),
  unique (store_id, user_id)
);
create index if not exists store_members_user_idx on public.store_members (user_id, store_id);

create table if not exists public.suppliers (
  id text primary key,
  store_id text not null references public.stores(id) on delete cascade,
  name text not null,
  nit text default '',
  contact text default '',
  phone text default '',
  address text default '',
  category text default 'General',
  updated_at timestamptz not null default now()
);
create index if not exists suppliers_store_idx on public.suppliers (store_id);

create table if not exists public.products (
  id text primary key,
  store_id text not null references public.stores(id) on delete cascade,
  barcode text default '',
  name text not null,
  category text default 'Varios / Otros',
  unit text default 'und',
  cost_price numeric(12,2) not null default 0,
  sale_price numeric(12,2) not null default 0,
  stock numeric(12,3) not null default 0,
  min_stock numeric(12,3) not null default 5,
  icon text default '📦',
  updated_at timestamptz not null default now()
);
create index if not exists products_store_idx on public.products (store_id);
create index if not exists products_barcode_idx on public.products (store_id, barcode);

create table if not exists public.customers (
  id text primary key,
  store_id text not null references public.stores(id) on delete cascade,
  name text not null,
  phone text default '',
  address text default '',
  credit_limit numeric(12,2) not null default 0,
  balance numeric(12,2) not null default 0,
  notes text default '',
  updated_at timestamptz not null default now()
);
create index if not exists customers_store_idx on public.customers (store_id);

create table if not exists public.sales (
  id text primary key,
  store_id text not null references public.stores(id) on delete cascade,
  customer_id text,
  payment_method text not null default 'efectivo',
  total numeric(12,2) not null default 0,
  items jsonb not null default '[]'::jsonb,
  sold_by text default '',
  status text not null default 'COMPLETADA',
  sold_at timestamptz not null default now()
);
create index if not exists sales_store_date_idx on public.sales (store_id, sold_at desc);

create table if not exists public.credit_payments (
  id text primary key,
  store_id text not null references public.stores(id) on delete cascade,
  customer_id text not null,
  amount numeric(12,2) not null default 0,
  notes text default '',
  received_by text default '',
  paid_at timestamptz not null default now()
);
create index if not exists credit_payments_store_idx on public.credit_payments (store_id, paid_at desc);

create table if not exists public.purchases (
  id text primary key,
  store_id text not null references public.stores(id) on delete cascade,
  document_type text not null default 'FACTURA',
  supplier_id text,
  supplier_name text default '',
  invoice_number text not null,
  issue_date text default '',
  due_date text default '',
  warehouse text default 'Tienda Principal',
  currency text default 'COP',
  subtotal numeric(12,2) default 0,
  tax_total numeric(12,2) default 0,
  discount_total numeric(12,2) default 0,
  total numeric(12,2) not null default 0,
  validation_status text default '',
  ocr_raw jsonb,
  attachment_path text,
  source_order_id text,
  items jsonb not null default '[]'::jsonb,
  registered_by text default '',
  purchased_at timestamptz not null default now()
);
create index if not exists purchases_store_date_idx on public.purchases (store_id, purchased_at desc);

create table if not exists public.purchase_orders (
  id text primary key,
  store_id text not null references public.stores(id) on delete cascade,
  order_number text not null,
  issue_date text default '',
  due_date text default '',
  warehouse text default 'Tienda Principal',
  supplier_id text,
  supplier_name text default '',
  currency text default 'COP',
  subtotal numeric(12,2) default 0,
  tax_total numeric(12,2) default 0,
  discount_total numeric(12,2) default 0,
  total numeric(12,2) not null default 0,
  status text not null default 'PENDIENTE_RECEPCION',
  validation_status text default '',
  ocr_raw jsonb,
  attachment_path text,
  items jsonb not null default '[]'::jsonb,
  created_by text default '',
  created_at timestamptz not null default now(),
  received_at timestamptz,
  received_by text
);
create index if not exists purchase_orders_store_idx on public.purchase_orders (store_id, status);

create table if not exists public.inventory_movements (
  id text primary key,
  store_id text not null references public.stores(id) on delete cascade,
  movement_type text not null,
  document_number text default '',
  warehouse text default 'Tienda Principal',
  supplier_name text default '',
  product_id text,
  product_name text default '',
  quantity numeric(12,3) not null default 0,
  previous_stock numeric(12,3) not null default 0,
  new_stock numeric(12,3) not null default 0,
  old_cost numeric(12,2) default 0,
  new_cost numeric(12,2) default 0,
  unit_cost numeric(12,2) default 0,
  attachment_path text,
  registered_by text default '',
  moved_at timestamptz not null default now()
);
create index if not exists inventory_movements_store_idx on public.inventory_movements (store_id, moved_at desc);

create table if not exists public.price_history (
  id text primary key,
  store_id text not null references public.stores(id) on delete cascade,
  product_id text,
  product_name text default '',
  old_cost numeric(12,2) default 0,
  new_cost numeric(12,2) default 0,
  old_price numeric(12,2) default 0,
  new_price numeric(12,2) default 0,
  changed_by text default '',
  reason text default '',
  changed_at timestamptz not null default now()
);
create index if not exists price_history_store_idx on public.price_history (store_id, changed_at desc);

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

create policy store_members_select on public.store_members
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy store_members_insert on public.store_members
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and role = 'admin'
    and exists (
      select 1 from public.stores s
      where s.id = store_members.store_id
        and s.owner_user_id = (select auth.uid())
    )
  );

create policy stores_select on public.stores
  for select to authenticated
  using (
    owner_user_id is null
    or owner_user_id = (select auth.uid())
    or exists (
      select 1 from public.store_members m
      where m.store_id = stores.id and m.user_id = (select auth.uid())
    )
  );

create policy stores_claim_owner on public.stores
  for update to authenticated
  using (owner_user_id is null)
  with check (owner_user_id = (select auth.uid()));

create policy stores_admin_write on public.stores
  for update to authenticated
  using (exists (
    select 1 from public.store_members m
    where m.store_id = stores.id and m.user_id = (select auth.uid()) and m.role = 'admin'
  ))
  with check (exists (
    select 1 from public.store_members m
    where m.store_id = stores.id and m.user_id = (select auth.uid()) and m.role = 'admin'
  ));

create policy products_select on public.products
  for select to authenticated
  using (exists (
    select 1 from public.store_members m
    where m.store_id = products.store_id and m.user_id = (select auth.uid())
  ));

create policy products_admin_insert on public.products
  for insert to authenticated
  with check (exists (
    select 1 from public.store_members m
    where m.store_id = products.store_id and m.user_id = (select auth.uid()) and m.role = 'admin'
  ));

create policy products_member_update on public.products
  for update to authenticated
  using (exists (
    select 1 from public.store_members m
    where m.store_id = products.store_id and m.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.store_members m
    where m.store_id = products.store_id and m.user_id = (select auth.uid())
  ));

create policy customers_member_all on public.customers
  for all to authenticated
  using (exists (
    select 1 from public.store_members m
    where m.store_id = customers.store_id and m.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.store_members m
    where m.store_id = customers.store_id and m.user_id = (select auth.uid())
  ));

create policy sales_member_all on public.sales
  for all to authenticated
  using (exists (
    select 1 from public.store_members m
    where m.store_id = sales.store_id and m.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.store_members m
    where m.store_id = sales.store_id and m.user_id = (select auth.uid())
  ));

create policy credit_payments_member_all on public.credit_payments
  for all to authenticated
  using (exists (
    select 1 from public.store_members m
    where m.store_id = credit_payments.store_id and m.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.store_members m
    where m.store_id = credit_payments.store_id and m.user_id = (select auth.uid())
  ));

create policy suppliers_admin_all on public.suppliers
  for all to authenticated
  using (exists (
    select 1 from public.store_members m
    where m.store_id = suppliers.store_id and m.user_id = (select auth.uid()) and m.role = 'admin'
  ))
  with check (exists (
    select 1 from public.store_members m
    where m.store_id = suppliers.store_id and m.user_id = (select auth.uid()) and m.role = 'admin'
  ));

create policy purchases_admin_all on public.purchases
  for all to authenticated
  using (exists (
    select 1 from public.store_members m
    where m.store_id = purchases.store_id and m.user_id = (select auth.uid()) and m.role = 'admin'
  ))
  with check (exists (
    select 1 from public.store_members m
    where m.store_id = purchases.store_id and m.user_id = (select auth.uid()) and m.role = 'admin'
  ));

create policy purchase_orders_admin_all on public.purchase_orders
  for all to authenticated
  using (exists (
    select 1 from public.store_members m
    where m.store_id = purchase_orders.store_id and m.user_id = (select auth.uid()) and m.role = 'admin'
  ))
  with check (exists (
    select 1 from public.store_members m
    where m.store_id = purchase_orders.store_id and m.user_id = (select auth.uid()) and m.role = 'admin'
  ));

create policy inventory_movements_admin_all on public.inventory_movements
  for all to authenticated
  using (exists (
    select 1 from public.store_members m
    where m.store_id = inventory_movements.store_id and m.user_id = (select auth.uid()) and m.role = 'admin'
  ))
  with check (exists (
    select 1 from public.store_members m
    where m.store_id = inventory_movements.store_id and m.user_id = (select auth.uid()) and m.role = 'admin'
  ));

create policy price_history_admin_all on public.price_history
  for all to authenticated
  using (exists (
    select 1 from public.store_members m
    where m.store_id = price_history.store_id and m.user_id = (select auth.uid()) and m.role = 'admin'
  ))
  with check (exists (
    select 1 from public.store_members m
    where m.store_id = price_history.store_id and m.user_id = (select auth.uid()) and m.role = 'admin'
  ));

insert into storage.buckets (id, name, public)
values ('purchase-documents', 'purchase-documents', false)
on conflict (id) do nothing;

create policy purchase_docs_admin_select on storage.objects
  for select to authenticated
  using (bucket_id = 'purchase-documents' and exists (
    select 1 from public.store_members m
    where m.user_id = (select auth.uid()) and m.role = 'admin'
  ));

create policy purchase_docs_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'purchase-documents' and exists (
    select 1 from public.store_members m
    where m.user_id = (select auth.uid()) and m.role = 'admin'
  ));

create policy purchase_docs_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'purchase-documents' and exists (
    select 1 from public.store_members m
    where m.user_id = (select auth.uid()) and m.role = 'admin'
  ));
