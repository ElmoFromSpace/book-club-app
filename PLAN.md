# Book Club App — Plan

A desktop app (Windows + Mac) for running a winter book club. Members sign in, post to shared
boards, and build their own movable flowcharts. Visual direction: calm, dark, grid-of-blocks,
inspired by Are.na's feel (not its branding), with pixel-art scenes inside the channels.

## Concepts

| Thing | What it is |
|---|---|
| **Club** | A group with its own channels, canvas, meetings and votes. Joined with an invite code |
| **Channel** | A board. One per book, themes that belong to a book, and an intro only the owner fills |
| **Block** | A quote, note, question, link, or image posted by a member |
| **Connection** | A block can live in several channels at once |
| **Canvas** | A second view of the same blocks and channels, as boxes and arrows you can edit |
| **Link** | A member-drawn arrow between two blocks (e.g. a character map); canvas only |
| **Meeting** | Found by overlap: members mark the hours they can make, week by week |
| **Vote** | Which books to read, 2 votes each; the club's owner opens and closes it |
| **Note** | Private to its writer, filed under a channel or in the scratchpad |

## Stack (and why)

| Layer | Choice | Why |
|---|---|---|
| UI | **React + TypeScript**, built with **Vite** | Most common, tons of learning material, TS catches mistakes early |
| Flowcharts | **React Flow** (`@xyflow/react`) | Draggable nodes/edges out of the box; we only style it |
| Backend | **Supabase** (Postgres database + auth + file storage) | No server code to write at first; real SQL you already know from class |
| Desktop wrapper | **Tauri** | Turns the web app into a small .exe / .dmg. Added *last* — no Rust needed early |

Key idea: we build it as a normal web app first (runs in the browser while developing),
then wrap it for desktop at the end. That keeps the learning curve to one new thing at a time.

## Canvas: decisions (2026-12-12)

- The canvas is **not separate data**: it shows the club's existing channels and blocks as boxes,
  and each block-in-channel connection as an arrow. Editing on the canvas edits the same data
  the grid shows. The grid view stays; the canvas is a second view.
- **Block-to-channel arrows** = connections. Drawing one connects your block; deleting one disconnects it.
- **Block-to-block arrows** = a new kind of data, *links* (`block_links` table), for things like
  character maps. Everyone sees all links; any member can link any two blocks,
  and you can delete only links you drew.
- **Layout is personal**: everyone sees the same boxes and arrows, but where boxes sit is saved
  per member and per canvas (`node_positions` table), so nobody moves anyone else's arrangement.
- Since 2026-12-24 every channel also has a canvas of its own, showing only its blocks. Lines pick the
  sides that face each other instead of always using top and bottom.
- Adding on the canvas: drag from a channel into empty space to create a new block there;
  clicking a block opens the same edit form as the grid.

## Milestones

Each milestone ends with something you can click on. You write a meaningful part of each one.

1. ✅ **Setup**: install Node, create the Vite + React project, run it in the browser, tour the files
2. ✅ **Static UI**: hard-coded channels and blocks in an Are.na-style grid (learn components + props + CSS)
3. ✅ **Database**: Supabase project, tables for channels/blocks, load real data (learn async + SQL schema)
4. ✅ **Accounts**: email + password sign-in; blocks show who posted them (learn auth + row-level security)
5. ✅ **Posting**: add / edit / delete blocks, connect a block to several channels (learn forms + state)
6. ✅ **Canvas**: a graph view of channels + blocks (learn a third-party library), in four steps:
   - ✅ 6a. Read-only graph: channels, blocks and connections drawn with React Flow; a Grid / Canvas switch
   - ✅ 6b. Personal layout: drag boxes, positions saved per member
   - ✅ 6c. Edit on the canvas: draw/delete arrows to connect/disconnect, create blocks, click to edit
   - ✅ 6d. Block-to-block links: new table + rules, draw and delete links
7. ✅ **Meetings**: a shared week where everyone marks the hours they can make
8. ✅ **Desktop**: wrap with Tauri, build Windows + Mac installers, share with members

9. ✅ **Clubs and the big redesign** (2026-12-24, built by Claude): dark mode, several clubs, voting,
   private notebooks, a canvas per channel, channels that open like books, 13 pixel-art scenes (17 now, with *Medium Raw*, *Trust*, *Dune* and *Misbehaving*)

## Before sharing with members

- ✅ Clubs are private: you need the club's invite code, checked by the database (`club_invites` table)
- ✅ Creating and editing channels from the app: any member can add one, its maker can change it

## Open questions

- How many members? (affects nothing big, but good to know for invites)
- Do members need to post images, or text + links only to start?
