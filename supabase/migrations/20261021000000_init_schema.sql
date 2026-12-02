-- =============================================================
-- Bento Portfolio Builder — Initial Schema
-- Fase 1: profiles + bento_items + RLS + Storage buckets
-- =============================================================

-- ---------- profiles ----------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text unique,
  display_name text,
  bio          text,
  avatar_url   text,
  theme        text not null default 'light',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint profiles_username_format
    check (username is null or username ~ '^[a-z0-9_]{3,32}$'),
  constraint profiles_theme_valid
    check (theme in ('light', 'dark', 'system'))
);

-- ---------- bento_items (polymorphic JSONB) ----------
create table if not exists public.bento_items (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles (id) on delete cascade,
  type           text not null,
  position_order integer not null default 0,
  col_span       smallint not null default 1,
  row_span       smallint not null default 1,
  content        jsonb not null default '{}'::jsonb,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint bento_items_type_valid
    check (type in ('social', 'text', 'image')),
  constraint bento_items_col_span_valid
    check (col_span in (1, 2)),
  constraint bento_items_row_span_valid
    check (row_span in (1, 2))
);

-- Composite index: "fetch my grid, in order" is the hot query.
create index if not exists bento_items_user_id_position_order_idx
  on public.bento_items (user_id, position_order);

-- ---------- updated_at trigger ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists bento_items_set_updated_at on public.bento_items;
create trigger bento_items_set_updated_at
  before update on public.bento_items
  for each row execute function public.set_updated_at();

-- ---------- auto-create profile row on signup ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Never expose a SECURITY DEFINER function as a callable endpoint.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================
-- Row Level Security
-- =============================================================
alter table public.profiles    enable row level security;
alter table public.bento_items enable row level security;

-- profiles: world-readable (public portfolio), self-writable.
drop policy if exists "Profiles are publicly readable" on public.profiles;
create policy "Profiles are publicly readable"
  on public.profiles for select
  to anon, authenticated
  using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- bento_items: world-readable, owner-writable.
drop policy if exists "Bento items are publicly readable" on public.bento_items;
create policy "Bento items are publicly readable"
  on public.bento_items for select
  to anon, authenticated
  using (true);

drop policy if exists "Users can insert own bento items" on public.bento_items;
create policy "Users can insert own bento items"
  on public.bento_items for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own bento items" on public.bento_items;
create policy "Users can update own bento items"
  on public.bento_items for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own bento items" on public.bento_items;
create policy "Users can delete own bento items"
  on public.bento_items for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- =============================================================
-- Data API exposure
-- New tables are NOT auto-exposed to the Data/REST API.
-- Grant explicitly, otherwise anon/authenticated get "table not found".
-- =============================================================
grant usage on schema public to anon, authenticated;

revoke all on table public.profiles from anon, authenticated;
revoke all on table public.bento_items from anon, authenticated;

grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;

grant select on public.bento_items to anon, authenticated;
grant insert, update, delete on public.bento_items to authenticated;

-- =============================================================
-- Storage buckets (public CDN reads, owner-only writes)
-- =============================================================
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('bento-images', 'bento-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read avatars" on storage.objects;
create policy "Public read avatars"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'avatars');

drop policy if exists "Users insert own avatar" on storage.objects;
create policy "Users insert own avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- upsert needs INSERT + SELECT + UPDATE together, or replacement silently fails
drop policy if exists "Users update own avatar" on storage.objects;
create policy "Users update own avatar"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users delete own avatar" on storage.objects;
create policy "Users delete own avatar"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Public read bento images" on storage.objects;
create policy "Public read bento images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'bento-images');

drop policy if exists "Users insert own bento image" on storage.objects;
create policy "Users insert own bento image"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'bento-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users update own bento image" on storage.objects;
create policy "Users update own bento image"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'bento-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'bento-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users delete own bento image" on storage.objects;
create policy "Users delete own bento image"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'bento-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
