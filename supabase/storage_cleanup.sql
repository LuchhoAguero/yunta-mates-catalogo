create table if not exists public.storage_cleanup_jobs (
  id bigserial primary key,
  bucket text not null,
  image_urls text[] not null default '{}',
  reason text not null default 'cleanup',
  status text not null default 'pending' check (status in ('pending', 'processing', 'done', 'error')),
  attempts integer not null default 0,
  last_error text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_storage_cleanup_jobs_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_storage_cleanup_jobs_updated_at on public.storage_cleanup_jobs;
create trigger trg_storage_cleanup_jobs_updated_at
before update on public.storage_cleanup_jobs
for each row
execute function public.set_storage_cleanup_jobs_updated_at();

alter table public.storage_cleanup_jobs enable row level security;

drop policy if exists storage_cleanup_jobs_insert_admin on public.storage_cleanup_jobs;
create policy storage_cleanup_jobs_insert_admin
on public.storage_cleanup_jobs
for insert
to authenticated
with check (
  exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
  )
);

drop policy if exists storage_cleanup_jobs_select_admin on public.storage_cleanup_jobs;
create policy storage_cleanup_jobs_select_admin
on public.storage_cleanup_jobs
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
  )
);

-- service_role (Edge Functions) bypasses RLS, no extra policy needed for processing.
