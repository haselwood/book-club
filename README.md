# Book Club

A shareable app for your book club: anyone with the link can add book suggestions, pick a book at random (which moves it from suggestions to picks), and manually add book picks.

## Setup

1. **Clone and install**

   ```bash
   git clone https://github.com/haselwood/book-club.git
   cd book-club
   npm install
   ```

2. **Supabase**

   - Create a project at [supabase.com/dashboard](https://supabase.com/dashboard).
   - In the SQL Editor, run the migration in `supabase/migrations/20250316000000_initial.sql` to create the `suggestions` and `book_picks` tables (and RLS policies).
   - In Project Settings → API, copy the project URL and the **service_role** key (keep this secret).

3. **Environment**

   Copy the example env file and fill in your Supabase values:

   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local`:

   - `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
   - `SUPABASE_SERVICE_ROLE_KEY` — your Supabase service role key

4. **Run locally**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Share the link

Share the app URL (e.g. `http://localhost:3000` in dev, or your deployed URL) with your book club. Anyone with the link can:

- Add book suggestions (title, optional author)
- Pick a book at random (moves one suggestion to the “Book picks” list)
- Manually add a book to the picks list

There is no login — the link is the only gate.

## Deploy

Deploy to Vercel (or any Node host that supports Next.js). Add the same env vars in your project’s environment. The deployed URL is the one to share.
