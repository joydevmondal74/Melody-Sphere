create extension if not exists pgcrypto;

create table if not exists public.listener_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  handle text,
  selected_mood text not null default 'chill',
  active_playlist_id uuid,
  play_counts jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.user_playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.playlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  playlist_id uuid not null references public.user_playlists(id) on delete cascade,
  source_id text not null,
  track_payload jsonb not null,
  position integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  unique (playlist_id, source_id)
);

create table if not exists public.liked_tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_id text not null,
  track_payload jsonb not null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, source_id)
);

create table if not exists public.recent_tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_id text not null,
  track_payload jsonb not null,
  played_at timestamptz not null default timezone('utc', now()),
  unique (user_id, source_id)
);

alter table public.listener_profiles enable row level security;
alter table public.user_playlists enable row level security;
alter table public.playlist_items enable row level security;
alter table public.liked_tracks enable row level security;
alter table public.recent_tracks enable row level security;

create policy "profiles_select_own"
on public.listener_profiles
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "profiles_insert_own"
on public.listener_profiles
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "profiles_update_own"
on public.listener_profiles
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "playlists_select_own"
on public.user_playlists
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "playlists_insert_own"
on public.user_playlists
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "playlists_update_own"
on public.user_playlists
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "playlists_delete_own"
on public.user_playlists
for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy "playlist_items_select_own"
on public.playlist_items
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "playlist_items_insert_own"
on public.playlist_items
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "playlist_items_update_own"
on public.playlist_items
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "playlist_items_delete_own"
on public.playlist_items
for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy "liked_tracks_select_own"
on public.liked_tracks
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "liked_tracks_insert_own"
on public.liked_tracks
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "liked_tracks_delete_own"
on public.liked_tracks
for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy "recent_tracks_select_own"
on public.recent_tracks
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "recent_tracks_insert_own"
on public.recent_tracks
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "recent_tracks_update_own"
on public.recent_tracks
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "recent_tracks_delete_own"
on public.recent_tracks
for delete
to authenticated
using ((select auth.uid()) = user_id);
