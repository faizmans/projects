-- Studio55 : run this whole file once in Supabase -> SQL Editor -> New query -> Run.
-- It is safe to run again (it drops and recreates the policies).

-- 1. Products table
create table if not exists public.products (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  category    text,
  price       numeric not null check (price >= 0),
  sizes       text,
  description text,
  in_stock    boolean not null default true,
  media       jsonb not null default '[]'::jsonb,   -- [{"url":"https://...","type":"image|video"}], cover first
  created_at  timestamptz not null default now()
);
create index if not exists products_created_idx on public.products (created_at desc);

-- 2. Row Level Security: everyone can read, only a signed-in owner can change
alter table public.products enable row level security;
drop policy if exists "public read"  on public.products;
drop policy if exists "auth insert"  on public.products;
drop policy if exists "auth update"  on public.products;
drop policy if exists "auth delete"  on public.products;
create policy "public read" on public.products for select using (true);
create policy "auth insert" on public.products for insert to authenticated with check (true);
create policy "auth update" on public.products for update to authenticated using (true) with check (true);
create policy "auth delete" on public.products for delete to authenticated using (true);

-- 3. Storage bucket for photos and short videos (public read, 25 MB per file)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 26214400,
        array['image/webp','image/jpeg','image/png','video/mp4','video/webm'])
on conflict (id) do update
  set public = true, file_size_limit = 26214400,
      allowed_mime_types = array['image/webp','image/jpeg','image/png','video/mp4','video/webm'];

drop policy if exists "img public read" on storage.objects;
drop policy if exists "img auth insert" on storage.objects;
drop policy if exists "img auth update" on storage.objects;
drop policy if exists "img auth delete" on storage.objects;
create policy "img public read" on storage.objects for select using (bucket_id = 'product-images');
create policy "img auth insert" on storage.objects for insert to authenticated with check (bucket_id = 'product-images');
create policy "img auth update" on storage.objects for update to authenticated using (bucket_id = 'product-images');
create policy "img auth delete" on storage.objects for delete to authenticated using (bucket_id = 'product-images');
