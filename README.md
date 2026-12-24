# Book Club App

A calm, Are.na-inspired app for running a book club. Members sign in and collect **blocks**
(notes, quotes, links) into **channels** (one per book, plus themes like "Memory").
A block can live in several channels at once.

Built with React + TypeScript (Vite) and Supabase. Work in progress: see [PLAN.md](PLAN.md)
for what's done and what's next (meetings).

## What works today

- Invite-only email + password accounts, each with a profile
- Create channels, and browse their blocks in a grid
- Add text, quote and link blocks; edit and delete your own
- Connect a block to several channels
- A canvas view of the whole club: draw lines to connect blocks to channels or to each other,
  add and edit blocks in place, and arrange the boxes your own way
- Members-only data: the database's security rules hide everything from signed-out visitors
  and stop members from changing each other's blocks
- A desktop app for Windows and Mac (members: see [INSTALL.md](INSTALL.md))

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

**B. Start your own club.**

1. Create a free project at [supabase.com](https://supabase.com).
2. In the dashboard, go to **Authentication → Sign In / Providers → Email**: keep
   **Enable Email provider** on and turn **Confirm email** off. (Supabase's built-in email
   service only sends to your own team, so confirmation emails wouldn't reach members.)
3. Open **SQL Editor → New query**, paste the whole of [`supabase/setup.sql`](supabase/setup.sql)
   and click **Run**. It creates every table, the security rules and four starter channels.
4. Sign-up is invite-only, so add a code. In a new query, run this with your own hard-to-guess code
   (don't save it in the repo), then give it to your members:
   ```sql
   insert into invite_codes (code) values ('your-code-here');
   ```
5. Copy your **Project URL** and **anon** (or **publishable**) key from the project's
   **Connect** button or **Project Settings → API**. Don't use the `service_role` / secret key.

### 3. Add your keys

Copy `.env.example` to `.env.local` and fill in the two values. `.env.local` is git-ignored,
so the keys stay on your computer.

### 4. Start it

```sh
npm run dev
```

Open http://localhost:5173, click **create an account**, and sign up with your
invite code.

## Adding channels

Click **+ New channel** on the front page. Any member can add one; only the person who made a
channel can edit it, or delete it once it's empty. The starter channels from `setup.sql` have no
maker, so change those in Supabase's **Table Editor → channels**.

## Building the desktop app

- **Try it in a window:** `npm run tauri dev` (needs [Rust and the C++ build tools](https://v2.tauri.app/start/prerequisites/)).
- **Publish a new version:** raise `version` in `src-tauri/tauri.conf.json`, push, then on GitHub go to
  **Actions → Release → Run workflow**. It builds both installers and publishes them; members' apps
  then offer the update by themselves.

Publishing needs three settings in the GitHub repo: the variables `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY`, and the secret `TAURI_SIGNING_PRIVATE_KEY`. Updates are signed with that key,
and apps refuse any that aren't. Starting your own club? Make your own key with
`npx tauri signer generate`, and put its public half and your repo's address in `tauri.conf.json`.

The Supabase URL and anon key are built into the app, so members don't need a `.env.local` file.

## Project layout

```
src/
  App.tsx                 sign-in state, loading data, which page is showing
  types.ts                Block and Channel types used across the app
  lib/
    supabase.ts           the shared database client
    api.ts                every database read and write
    auth.ts               sign in / sign up / sign out
    database.types.ts     generated from the database (see below)
  components/             SignIn, ChannelIndex, ChannelPage, BlockCard, NewBlockForm, ConnectPanel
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
