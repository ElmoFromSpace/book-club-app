# Book Club App — Plan

A desktop app (Windows + Mac) for running a winter book club. Members sign in, post to shared
boards, and build their own movable flowcharts. Visual direction: calm, white, grid-of-blocks,
inspired by Are.na's feel (not its branding).

## Concepts

| Thing | What it is |
|---|---|
| **Season** | e.g. "Winter 2026": reading schedule + meeting dates |
| **Channel** | A board. One per book, plus theme channels ("grief", "cities") |
| **Block** | A quote, note, question, link, or image posted by a member |
| **Connection** | A block can live in several channels at once |
| **Canvas** | A member's own movable flowchart: nodes + arrows (characters, themes, plot) |
| **Meeting** | A date tied to a book, with discussion questions and RSVPs |

## Stack (and why)

| Layer | Choice | Why |
|---|---|---|
| UI | **React + TypeScript**, built with **Vite** | Most common, tons of learning material, TS catches mistakes early |
| Flowcharts | **React Flow** (`@xyflow/react`) | Draggable nodes/edges out of the box; we only style it |
| Backend | **Supabase** (Postgres database + auth + file storage) | No server code to write at first; real SQL you already know from class |
| Desktop wrapper | **Tauri** | Turns the web app into a small .exe / .dmg. Added *last* — no Rust needed early |

Key idea: we build it as a normal web app first (runs in the browser while developing),
then wrap it for desktop at the end. That keeps the learning curve to one new thing at a time.

## Canvases: decisions

- Each member owns their canvases. Others can **view** them (read-only) to start.
- Nodes can optionally point at a block (e.g. a quote node links back to the quote).
- Saved as JSON (node positions + edges) in the database.
- Later, maybe: shared canvases that several people edit live (real-time is harder; parked for v2).

## Milestones

Each milestone ends with something you can click on. You write a meaningful part of each one.

1. ✅ **Setup**: install Node, create the Vite + React project, run it in the browser, tour the files
2. ✅ **Static UI**: hard-coded channels and blocks in an Are.na-style grid (learn components + props + CSS)
3. ✅ **Database**: Supabase project, tables for channels/blocks, load real data (learn async + SQL schema)
4. ✅ **Accounts**: email + password sign-in; blocks show who posted them (learn auth + row-level security)
5. ✅ **Posting**: add / edit / delete blocks, connect a block to several channels (learn forms + state)
6. **Canvases**: React Flow canvas per user, save/load positions (learn a third-party library)
7. **Season & meetings**: schedule page, RSVPs
8. **Desktop**: wrap with Tauri, build Windows + Mac installers, share with members

## Before sharing with members

- Invite-only sign-up: right now anyone with the app could create an account
- Creating and editing channels from the app (today they're added in Supabase)

## Open questions

- How many members? (affects nothing big, but good to know for invites)
- Do members need to post images, or text + links only to start?
- Any private stuff, e.g. notes only the author can see?
