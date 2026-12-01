-- EVEN restaurants (winter + summer). Photos live on Cloudinary under even/restaurants/.
-- location      = general location used by the filters ("Saint-Tropez", "Courchevel 1850")
-- location_line = exact place shown on the listing page ("Pampelonne Beach, Ramatuelle, Saint-Tropez")
-- Safe to re-run.

create table if not exists public.restaurants (
  id             text primary key,
  slug           text not null,
  title          text not null,
  season         text not null check (season in ('winter', 'summer')),
  region         text not null default '',
  location       text not null default '',
  location_line  text not null default '',
  cuisine        text not null default '',
  opening_times  jsonb not null default '[]'::jsonb,
  features       jsonb not null default '[]'::jsonb,
  overview       text not null default '',
  image          text not null default '',
  gallery        jsonb not null default '[]'::jsonb,
  sort_order     integer not null default 0,
  published      boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create unique index if not exists restaurants_season_slug_key on public.restaurants (season, slug);
create index if not exists restaurants_season_sort_idx on public.restaurants (season, sort_order);

alter table public.restaurants enable row level security;
drop policy if exists "published restaurants are public" on public.restaurants;
create policy "published restaurants are public"
  on public.restaurants for select using (published);
