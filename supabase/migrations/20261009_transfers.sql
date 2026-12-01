-- EVEN transfer fleets (car / helicopter / jet) for winter + summer.
-- Images live on Cloudinary under even/transfers/; `images` holds their URLs.
-- Safe to re-run.

create table if not exists public.transfers (
  id               text primary key,
  slug             text not null,
  name             text not null,
  season           text not null check (season in ('winter', 'summer')),
  type             text not null check (type in ('car', 'helicopter', 'jet')),
  description      text not null default '',
  passengers       integer not null default 0,
  luggage          text not null default '',
  speed_or_engine  text not null default '',
  engine           text not null default '',
  duration         text not null default '',
  price            text not null default '',
  images           jsonb not null default '[]'::jsonb,
  sort_order       integer not null default 0,
  published        boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create unique index if not exists transfers_season_type_slug_key
  on public.transfers (season, type, slug);

create index if not exists transfers_season_type_idx
  on public.transfers (season, type, sort_order);

alter table public.transfers enable row level security;
drop policy if exists "published transfers are public" on public.transfers;
create policy "published transfers are public"
  on public.transfers for select using (published);
