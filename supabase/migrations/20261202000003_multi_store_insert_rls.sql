-- Migracion 3: Permitir creacion de multiples tiendas aisladas por owner_user_id = auth.uid()
-- y evitar lectura de filas de tienda no pertenecientes al usuario autenticado.

create policy stores_owner_insert on public.stores
  for insert to authenticated
  with check (owner_user_id = (select auth.uid()));

alter policy stores_select on public.stores
  using (owner_user_id = (select auth.uid()));
