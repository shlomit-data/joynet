create extension if not exists pgcrypto;
create extension if not exists vector;

do $$ begin
  create type public.item_type as enum ('screenshot', 'image', 'link', 'note', 'audio');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.importance_level as enum ('low', 'normal', 'high');
exception
  when duplicate_object then null;
end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  description text,
  type public.item_type not null,
  source_url text,
  image_url text,
  audio_url text,
  extracted_text text,
  ai_summary text,
  user_notes text,
  category text,
  importance_level public.importance_level not null default 'normal',
  read_soon boolean not null default false,
  is_favorite boolean not null default false,
  embedding vector(1536),
  search_vector tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(description, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(user_notes, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(extracted_text, '')), 'C') ||
    setweight(to_tsvector('simple', coalesce(category, '')), 'C')
  ) stored,
  created_at timestamptz not null default now(),
  uploaded_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (owner_id, name)
);

create table if not exists public.item_tags (
  item_id uuid not null references public.items(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  tag_kind text not null default 'manual' check (tag_kind in ('suggested', 'manual')),
  created_at timestamptz not null default now(),
  primary key (item_id, tag_id)
);

create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, name)
);

create table if not exists public.board_items (
  board_id uuid not null references public.boards(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (board_id, item_id)
);

create table if not exists public.audio_notes (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  audio_url text,
  transcript text,
  duration_seconds integer,
  created_at timestamptz not null default now()
);

create table if not exists public.uploads (
  id uuid primary key default gen_random_uuid(),
  item_id uuid references public.items(id) on delete set null,
  bucket text not null default 'joynet-uploads',
  storage_path text not null,
  public_url text,
  original_filename text,
  mime_type text,
  size_bytes bigint,
  created_at timestamptz not null default now()
);

drop trigger if exists set_items_updated_at on public.items;
create trigger set_items_updated_at
before update on public.items
for each row execute function public.set_updated_at();

drop trigger if exists set_boards_updated_at on public.boards;
create trigger set_boards_updated_at
before update on public.boards
for each row execute function public.set_updated_at();

create index if not exists items_owner_uploaded_idx on public.items(owner_id, uploaded_at desc);
create index if not exists items_owner_importance_idx on public.items(owner_id, importance_level, read_soon);
create index if not exists items_search_idx on public.items using gin(search_vector);
create index if not exists items_embedding_idx on public.items using ivfflat (embedding vector_cosine_ops) with (lists = 100);
create index if not exists tags_owner_name_idx on public.tags(owner_id, name);
create index if not exists item_tags_tag_idx on public.item_tags(tag_id);
create index if not exists board_items_item_idx on public.board_items(item_id);
create index if not exists uploads_item_idx on public.uploads(item_id);

alter table public.items enable row level security;
alter table public.tags enable row level security;
alter table public.item_tags enable row level security;
alter table public.boards enable row level security;
alter table public.board_items enable row level security;
alter table public.audio_notes enable row level security;
alter table public.uploads enable row level security;

create policy "items are private"
on public.items
for all
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

create policy "tags are private"
on public.tags
for all
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

create policy "item tags follow item owner"
on public.item_tags
for all
using (
  exists (
    select 1 from public.items
    where items.id = item_tags.item_id
      and items.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.items
    where items.id = item_tags.item_id
      and items.owner_id = auth.uid()
  )
);

create policy "boards are private"
on public.boards
for all
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

create policy "board items follow board owner"
on public.board_items
for all
using (
  exists (
    select 1 from public.boards
    where boards.id = board_items.board_id
      and boards.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.boards
    where boards.id = board_items.board_id
      and boards.owner_id = auth.uid()
  )
);

create policy "audio notes follow item owner"
on public.audio_notes
for all
using (
  exists (
    select 1 from public.items
    where items.id = audio_notes.item_id
      and items.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.items
    where items.id = audio_notes.item_id
      and items.owner_id = auth.uid()
  )
);

create policy "uploads follow item owner"
on public.uploads
for all
using (
  item_id is null or exists (
    select 1 from public.items
    where items.id = uploads.item_id
      and items.owner_id = auth.uid()
  )
)
with check (
  item_id is null or exists (
    select 1 from public.items
    where items.id = uploads.item_id
      and items.owner_id = auth.uid()
  )
);

create or replace function public.search_items(search_text text)
returns setof public.items
language sql
stable
as $$
  select *
  from public.items
  where owner_id = auth.uid()
    and (
      search_text is null
      or search_text = ''
      or search_vector @@ plainto_tsquery('simple', search_text)
      or title ilike '%' || search_text || '%'
      or description ilike '%' || search_text || '%'
      or user_notes ilike '%' || search_text || '%'
      or extracted_text ilike '%' || search_text || '%'
      or category ilike '%' || search_text || '%'
    )
  order by uploaded_at desc;
$$;
