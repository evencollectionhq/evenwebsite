-- EVEN hotel catalogue (winter + summer). Images live on Cloudinary under even/hotels/.
-- Safe to re-run.

create table if not exists public.hotels (
  id               text primary key,
  slug             text not null,
  title            text not null,
  season           text not null check (season in ('winter', 'summer')),
  region           text not null default '',
  location         text not null default '',
  location_line    text not null default '',
  location_blurb   text not null default '',
  category         text not null default '',
  features         jsonb not null default '[]'::jsonb,
  price            numeric,
  price_unit       text not null default 'night',
  overview         text not null default '',
  highlights       jsonb not null default '[]'::jsonb,
  key_features     jsonb not null default '[]'::jsonb,
  gallery          jsonb not null default '{}'::jsonb,
  suites           jsonb not null default '[]'::jsonb,
  dining           jsonb not null default '[]'::jsonb,
  spa              jsonb not null default '{}'::jsonb,
  coming_soon      boolean not null default false,
  sort_order       integer not null default 0,
  published        boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create unique index if not exists hotels_season_slug_key on public.hotels (season, slug);
create index if not exists hotels_season_sort_idx on public.hotels (season, sort_order);

alter table public.hotels enable row level security;
drop policy if exists "published hotels are public" on public.hotels;
create policy "published hotels are public"
  on public.hotels for select using (published);
