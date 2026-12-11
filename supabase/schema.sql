-- YOUR TURN: write the three CREATE TABLE statements for the book club.
-- Keeping the SQL in this file means it's saved in git; when it's done,
-- paste it into Supabase's SQL Editor and click Run.
--
-- Supabase runs PostgreSQL. Postgres-specific bits you'll need:
--   uuid primary key default gen_random_uuid()   -> auto-generated unique IDs
--   timestamptz not null default now()           -> timestamp filled in automatically
--   check (col in ('a', 'b'))                    -> only allow certain values
--   references other_table(id) on delete cascade -> foreign key; deleting the parent deletes these rows
--   primary key (col_a, col_b)                   -> a composite key (a pair must be unique)
--
-- 1. channels
--      id          uuid, primary key, auto-generated
--      title       text, required
--      description text, optional
--      kind        text, required, only 'book' or 'theme'
--      created_at  timestamptz, required, defaults to now
--
-- 2. blocks
--      id          uuid, primary key, auto-generated
--      type        text, required, only 'text', 'quote' or 'link'
--      content     text, required
--      title       text, optional
--      url         text, optional
--      source      text, optional
--      author      text, required   (becomes a real user ID in Milestone 4)
--      created_at  timestamptz, required, defaults to now
--
-- 3. block_channels   <- the join table: one row per "this block is in this channel"
--      block_id    uuid, required, foreign key to blocks.id, cascade on delete
--      channel_id  uuid, required, foreign key to channels.id, cascade on delete
--      primary key is the PAIR (block_id, channel_id), so a block can't be added to the same channel twice
--
-- Why a join table instead of a channel_ids column on blocks?
-- A block can be in many channels and a channel holds many blocks: that's many-to-many,
-- and in SQL many-to-many always becomes a table in between.

CREATE TABLE channels (
	id uuid primary key default gen_random_uuid(),
    title TEXT not null,
    description TEXT,
    kind TEXT not null check (kind in ('book', 'theme')),
    created_at timestamptz not null default now()
);
CREATE TABLE blocks (
	id uuid primary key default gen_random_uuid(),
    created_at timestamptz not null default now(),
    type TEXT not null check (type in ('text', 'quote', 'link')),
    content TEXT not null,
    author TEXT not null,
    title TEXT,
    url TEXT,
    source TEXT
);

CREATE TABLE block_channels (
	block_id uuid not null references blocks(id) ON delete cascade,
    channel_id uuid not null references channels(id) ON delete cascade,
    primary key (block_id, channel_id)
);