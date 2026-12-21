-- BUNRO database (already applied to project mfghxuzaljszqnpgxlfv). Re-run only on a NEW project.
-- 1) Tables
create table public.categories (id int generated always as identity primary key, name text not null unique, sort_order int not null default 0);
create table public.menu_items (
  id int generated always as identity primary key,
  category_id int not null references public.categories(id) on delete cascade,
  name text not null, description text, price int, price_medium int, price_large int, pc_label text,
  in_stock boolean not null default true, is_bestseller boolean not null default false, image_url text,
  sort_order int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint has_a_price check (price is not null or price_medium is not null or price_large is not null),
  constraint prices_not_negative check (coalesce(price,0)>=0 and coalesce(price_medium,0)>=0 and coalesce(price_large,0)>=0));
create index menu_items_category_idx on public.menu_items(category_id);
create table public.chefs (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.chefs enable row level security;  -- no policies = nobody can read it through the API
create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path='' as $$ begin new.updated_at=now(); return new; end $$;
create trigger menu_items_touch before update on public.menu_items for each row execute function public.touch_updated_at();
create or replace function public.is_chef() returns boolean language sql stable security definer set search_path='' as $$ select exists (select 1 from public.chefs where user_id=(select auth.uid())) $$;
revoke all on function public.is_chef() from public, anon; grant execute on function public.is_chef() to authenticated;
-- 2) Security: public can read, only chefs can write
alter table public.categories enable row level security; alter table public.menu_items enable row level security;
create policy "menu is public" on public.categories for select to anon, authenticated using (true);
create policy "menu items are public" on public.menu_items for select to anon, authenticated using (true);
create policy "chef inserts categories" on public.categories for insert to authenticated with check ((select public.is_chef()));
create policy "chef updates categories" on public.categories for update to authenticated using ((select public.is_chef())) with check ((select public.is_chef()));
create policy "chef deletes categories" on public.categories for delete to authenticated using ((select public.is_chef()));
create policy "chef inserts items" on public.menu_items for insert to authenticated with check ((select public.is_chef()));
create policy "chef updates items" on public.menu_items for update to authenticated using ((select public.is_chef())) with check ((select public.is_chef()));
create policy "chef deletes items" on public.menu_items for delete to authenticated using ((select public.is_chef()));
alter publication supabase_realtime add table public.menu_items, public.categories;
-- 3) Authorise the chef AFTER creating the user in Authentication > Users (replace the email):
-- insert into public.chefs (user_id) select id from auth.users where email = 'chef@example.com';
