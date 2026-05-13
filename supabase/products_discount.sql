-- Add support for product discounts used by catalog cards and admin modal.
alter table if exists public.products
add column if not exists discount_percentage numeric(5,2) not null default 0;

update public.products
set discount_percentage = 0
where discount_percentage is null;

alter table public.products
drop constraint if exists products_discount_percentage_range;

alter table public.products
add constraint products_discount_percentage_range
check (discount_percentage >= 0 and discount_percentage <= 90);
