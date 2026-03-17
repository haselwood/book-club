-- Suggestions: books anyone can add to the pool
create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text,
  created_at timestamptz not null default now()
);

-- Book picks: selected (random or manual) books
create table if not exists public.book_picks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text,
  picked_at timestamptz not null default now(),
  source text not null check (source in ('random', 'manual'))
);

-- Allow public read/write for API use (Next.js API routes use service role; RLS can be enabled later)
alter table public.suggestions enable row level security;
alter table public.book_picks enable row level security;

create policy "Allow all for suggestions"
  on public.suggestions for all
  using (true)
  with check (true);

create policy "Allow all for book_picks"
  on public.book_picks for all
  using (true)
  with check (true);
