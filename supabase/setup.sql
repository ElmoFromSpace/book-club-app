-- Book club app: complete database setup for a NEW Supabase project.
--
-- Run this whole file once in Supabase's SQL Editor (New query -> paste -> Run).
-- It creates every table, the signup trigger and all the security rules.
--
-- The numbered files next to it (schema.sql, policies.sql, seed.sql, 002_..., 003_..., 004_...)
-- are the step-by-step history of how the original project was built. You don't need them.

-- ---------------------------------------------------------------------------
-- Members
-- ---------------------------------------------------------------------------

-- Supabase keeps accounts in auth.users, which the app can't read.
-- profiles holds the public part (display name), linked 1-to-1 by id.
create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  created_at   timestamptz not null default now()
);

-- Invite codes. Row Level Security with NO policies: nobody can read the codes through the app.
-- It starts empty, so nobody can sign up until you add a code (see the README).
create table invite_codes (
  code       text primary key,
  created_at timestamptz not null default now()
);

alter table invite_codes enable row level security;

-- When someone signs up, create their profile automatically.
-- The display name starts as the part of their email before the @.
-- Sign-up is invite-only: without a valid code, the error cancels the new account.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.invite_codes where code = new.raw_user_meta_data ->> 'invite_code') then
    raise exception 'invalid invite code...';
  end if;

  insert into public.profiles (id, display_name)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Channels, blocks, and which blocks are in which channels
-- ---------------------------------------------------------------------------

create table channels (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  kind        text not null check (kind in ('book', 'theme')),
  created_at  timestamptz not null default now(),
  created_by  uuid references profiles(id) on delete set null default auth.uid()
);

create table blocks (
  id         uuid primary key default gen_random_uuid(),
  type       text not null check (type in ('text', 'quote', 'link')),
  content    text not null,
  title      text,
  url        text,
  source     text,
  -- filled in automatically with whoever creates the block
  author_id  uuid not null default auth.uid() references profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Many-to-many: one row per "this block is in this channel".
create table block_channels (
  block_id   uuid not null references blocks(id) on delete cascade,
  channel_id uuid not null references channels(id) on delete cascade,
  primary key (block_id, channel_id)
);

-- ---------------------------------------------------------------------------
-- Security rules (Row Level Security)
-- Signed-out requests match no policy and get nothing.
-- ---------------------------------------------------------------------------

alter table profiles       enable row level security;
alter table channels       enable row level security;
alter table blocks         enable row level security;
alter table block_channels enable row level security;

-- profiles
create policy "Members can read profiles"
  on profiles for select to authenticated
  using (true);

create policy "Members can update their own profile"
  on profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- channels
create policy "Members can read channels"
  on channels for select to authenticated
  using (true);

create policy "Any member can create a channel under their name"
    on channels for insert to authenticated
    with check(created_by = auth.uid());

create policy "Members can only edit channels they made"
    on channels for update to authenticated
    using (created_by = auth.uid())
    with check(created_by = auth.uid());

create policy "Members can delete only empty channels they made"
    on channels for delete to authenticated
    using(created_by = auth.uid() and not exists (select 1 from block_channels where block_channels.channel_id = channels.id));

-- blocks
create policy "Members can read all blocks"
  on blocks for select to authenticated
  using (true);

create policy "Members can add blocks, but only as themselves"
  on blocks for insert to authenticated
  with check (author_id = auth.uid());

create policy "Members can edit only their own blocks"
  on blocks for update to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

create policy "Members can delete only their own blocks"
  on blocks for delete to authenticated
  using (author_id = auth.uid());

-- block_channels
create policy "Members can read all block_channels"
  on block_channels for select to authenticated
  using (true);

create policy "Members can put their own block into a channel"
  on block_channels for insert to authenticated
  with check (exists (
    select 1 from blocks
    where blocks.id = block_channels.block_id
      and blocks.author_id = auth.uid()
  ));

create policy "Members can take their own block out of a channel"
  on block_channels for delete to authenticated
  using (exists (
    select 1 from blocks
    where blocks.id = block_channels.block_id
      and blocks.author_id = auth.uid()
  ));

-- ---------------------------------------------------------------------------
-- Starter channels (optional: delete or change these before running)
-- Blocks aren't seeded: they need an author, and nobody has signed up yet.
-- ---------------------------------------------------------------------------

insert into channels (title, description, kind) values
  ('The Remains of the Day', 'December pick. Kazuo Ishiguro.', 'book'),
  ('Piranesi', 'January pick. Susanna Clarke.', 'book'),
  ('Memory', 'How the books handle remembering and misremembering.', 'theme'),
  ('Houses', 'Buildings as characters.', 'theme');

-- Each member's own canvas layout: where each box (channel or block) sits.
-- Private: you can only see and change your own rows.
create table node_positions (
	user_id uuid not null default auth.uid() references profiles(id) on delete cascade,
    node_id uuid not null,
    x double precision not null,
    y double precision not null,
    primary key (user_id, node_id)
);

alter table node_positions enable row level security;

create policy "Members can do anything, but only with their own rows"
	on node_positions for all to authenticated
    using (user_id = auth.uid())
    with check (user_id = auth.uid());

-- Links between blocks: anyone can link any two, only the person who drew a link can remove it.
create table block_links (
	from_block uuid not null references blocks(id) on delete cascade,
    to_block uuid not null references blocks(id) on delete cascade,
    created_by uuid not null default auth.uid() references profiles(id) on delete cascade,
    primary key (from_block, to_block),
    check (from_block <> to_block)
);

alter table block_links enable row level security;

create policy "Members can see every link"
	on block_links for select to authenticated
    using (true);
    
create policy "Members can link any two blocks, but only under their own name"
	on block_links for insert to authenticated
    with check (created_by = auth.uid());
    
create policy "Members can remove a link only if they drew it"
	on block_links for delete to authenticated
    using (created_by = auth.uid());
