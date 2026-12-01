-- EVEN brand kit (Drive "Branding Even"): logos, graphic elements, pattern, fonts
-- (files on Cloudinary under even/brand/), palette, typography, manual imagery and the brand
-- content extracted from the brand manual + branding research (kind = 'content').

create table if not exists public.brand_assets (
  id          text primary key,
  kind        text not null check (kind in ('logo', 'element', 'pattern', 'font', 'color', 'image', 'content', 'link')),
  name        text not null,
  role        text not null default '',          -- e.g. primary / secondary palette, heading / body font
  value       text not null default '',          -- hex for colours, font-family for fonts
  format      text not null default '',          -- svg / png / jpg / ttf / otf / pdf
  url         text not null default '',          -- Cloudinary secure URL
  public_id   text not null default '',
  width       integer,
  height      integer,
  bytes       bigint,
  source_path text not null default '',          -- path inside the Drive export
  sort_order  integer not null default 0,
  meta        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists brand_assets_kind_idx on public.brand_assets (kind, sort_order);

alter table public.brand_assets enable row level security;
drop policy if exists "brand assets are public" on public.brand_assets;
create policy "brand assets are public" on public.brand_assets for select using (true);
