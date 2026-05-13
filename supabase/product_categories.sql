create table if not exists public.product_categories (
  id bigserial primary key,
  name text not null unique,
  created_at timestamptz not null default now()
);

alter table public.product_categories enable row level security;

drop policy if exists product_categories_select_public on public.product_categories;
create policy product_categories_select_public
on public.product_categories
for select
to anon, authenticated
using (true);

drop policy if exists product_categories_insert_admin_only on public.product_categories;
create policy product_categories_insert_admin_only
on public.product_categories
for insert
to authenticated
with check (
  exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
  )
);

drop policy if exists product_categories_update_admin_only on public.product_categories;
create policy product_categories_update_admin_only
on public.product_categories
for update
to authenticated
using (
  exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
  )
);

drop policy if exists product_categories_delete_admin_only on public.product_categories;
create policy product_categories_delete_admin_only
on public.product_categories
for delete
to authenticated
using (
  exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
  )
);

insert into public.product_categories (name)
values
  ('mates'),
  ('bombillas'),
  ('termos')
on conflict (name) do nothing;
