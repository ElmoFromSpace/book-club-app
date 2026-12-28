# Book Club App

A calm, dark, Are.na-inspired app for running a book club. Members collect **blocks** (notes, quotes,
links) into **channels**: one per book, plus themes that belong to a book. A block can live in
several channels at once, and every channel opens like a book onto its own pixel-art scene.

Built with React + TypeScript (Vite) and Supabase. Work in progress: see [PLAN.md](PLAN.md)
for what's done and what's next.

## What works today

- Clubs: start your own, or join one with its invite code. You can be in several
- Channels with an animated background for the book they're about; themes share their book's
- Text, quote and link blocks; edit and delete your own, and connect them to several channels
- A canvas for the whole club and one for each channel: draw lines between blocks and channels,
  add and edit blocks in place, arrange the boxes your own way, and click a block to read all of it
- Comments on blocks, tucked away until you open them
- Meetings: everyone marks the hours they can make, week by week, and the best times light up
- Voting on what to read, with 2 votes each and a live ranking, which the club's owner opens and closes
- A list of who's in the club
- A private notebook, sorted by book or by channel, with a scratchpad
- Security rules in the database: only a club's members can see it, and nobody can change
  somebody else's blocks or read their notes
- A desktop app for Windows and Mac (members: see [INSTALL.md](INSTALL.md)), and a website version that
  works on phones too. Both use the same accounts and data

## Running it

You need [Node.js](https://nodejs.org) (the LTS version) and [Git](https://git-scm.com).

### 1. Get the code

```sh
git clone https://github.com/ElmoFromSpace/book-club-app.git
cd book-club-app
npm install
```

### 2. Connect a database

Pick one:

**A. Join an existing club.** Ask whoever runs it for their Supabase **Project URL**,
**anon key** and an **invite code** (sent privately, never committed), then skip to step 3.

**B. Use your own database.**

1. Create a free project at [supabase.com](https://supabase.com).
2. In the dashboard, go to **Authentication → Sign In / Providers → Email**: keep
   **Enable Email provider** on and turn **Confirm email** off. (Supabase's built-in email
   service only sends to your own team, so confirmation emails wouldn't reach members.)
3. Open **SQL Editor → New query**, paste the whole of [`supabase/setup.sql`](supabase/setup.sql)
   and click **Run**. It creates every table and the security rules.
4. Copy your **Project URL** and **anon** (or **publishable**) key from the project's
   **Connect** button or **Project Settings → API**. Don't use the `service_role` / secret key.

### 3. Add your keys

Copy `.env.example` to `.env.local` and fill in the two values. `.env.local` is git-ignored,
so the keys stay on your computer.

### 4. Start it

```sh
npm run dev
```

Open http://localhost:5173 and click **create an account**. With an invite code you land in that
club; without one, you start your own. The owner finds the club's invite code under the ▾ next to
its name, and can delete the club from the same menu.

## Channels and backgrounds

Click **+ new channel** on the front page. Any member can add one; only the person who made a
channel can edit it, or delete it once it's empty. A book channel picks its book from a list,
which decides its background, and a theme picks the book channel it belongs to. Books that aren't
in the list get the default background.

To add a background: list the book in `src/scenes/catalogue.ts`, draw it with the tools in
`src/scenes/px.ts` (the other scenes are examples), and register it in `src/scenes/index.ts`.

## Building the desktop app

- **Try it in a window:** `npm run tauri dev` (needs [Rust and the C++ build tools](https://v2.tauri.app/start/prerequisites/)).
- **Publish a new version:** raise `version` in `src-tauri/tauri.conf.json`, push, then on GitHub go to
  **Actions → Release → Run workflow**. It builds both installers and publishes them; members' apps
  then offer the update by themselves.

- **The website:** [winter-book-club.pages.dev](https://winter-book-club.pages.dev), on Cloudflare Pages. It
  updates by itself whenever `main` is pushed, so make any database change first. (For your own copy:
  connect the repo in Cloudflare Pages with build command `npm run build` and output folder `dist`, and
  add the two `VITE_` settings there.)

Publishing needs three settings in the GitHub repo: the variables `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY`, and the secret `TAURI_SIGNING_PRIVATE_KEY`. Updates are signed with that key,
and apps refuse any that aren't. Starting your own club? Make your own key with
`npx tauri signer generate`, and put its public half and your repo's address in `tauri.conf.json`.

The Supabase URL and anon key are built into the app, so members don't need a `.env.local` file.

## Project layout

```
src/
  App.tsx                 decides the screen: sign in, find a club, or the club itself
  types.ts                the types used across the app
  lib/
    supabase.ts           the shared database client
    api.ts                every database read and write
    auth.ts               sign in / sign up / sign out
    graph.ts              turns channels and blocks into boxes and lines
    week.ts               dates for the meetings page
    database.types.ts     generated from the database (see below)
  components/             one file per page or part of a page; ClubView holds them together
  scenes/                 the pixel-art backgrounds, drawn in code
supabase/
  setup.sql               full setup for a new project
  *.sql (others)          step-by-step history of how the original database was built
```

## After changing the database

If you change tables, regenerate the TypeScript types so the code matches:

```sh
npx supabase login
npx supabase gen types typescript --remote=YOUR_PROJECT_ID --schema public > src/lib/database.types.ts
```

`YOUR_PROJECT_ID` is the part before `.supabase.co` in your Project URL.
On Windows PowerShell 5, write the output with `| Out-File -Encoding utf8 src/lib/database.types.ts`
instead of `>`, which saves the file in an encoding TypeScript can't read.
