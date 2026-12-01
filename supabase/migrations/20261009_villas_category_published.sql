-- EVEN: our own properties (chalets / apartments / villas). Images live on Cloudinary;
-- `images` holds their URLs. Live API (Cimalpes) properties are never stored here.
-- Safe to re-run.

create table if not exists public.villas (
  id               text primary key,
  slug             text not null,
  name             text not null,
  location         text not null,
  guests           integer not null default 8,
  bedrooms         integer not null default 4,
  price_from       numeric not null default 0,
  description      text not null default '',
  about            text,
  features         jsonb not null default '[]'::jsonb,
  services         jsonb not null default '[]'::jsonb,
  images           jsonb not null default '[]'::jsonb,
  season           text not null default 'summer' check (season in ('winter', 'summer')),
  category         text not null default 'villas',
  published        boolean not null default true,
  show_on_homepage boolean not null default true,
  homepage_order   integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- If the table already existed without these columns
alter table public.villas add column if not exists category text not null default 'villas';
alter table public.villas add column if not exists published boolean not null default true;

alter table public.villas drop constraint if exists villas_category_check;
alter table public.villas
  add constraint villas_category_check check (category in ('chalets', 'apartments', 'villas'));

create unique index if not exists villas_slug_key on public.villas (slug);

-- Website reads published rows with the anon key; the admin writes with the service role.
alter table public.villas enable row level security;
drop policy if exists "published villas are public" on public.villas;
create policy "published villas are public" on public.villas for select using (published);
