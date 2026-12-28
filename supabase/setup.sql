-- Book club app: complete database setup for a NEW Supabase project.
--
-- Run this whole file once in Supabase's SQL Editor (New query -> paste -> Run).
-- The numbered files next to it are the step-by-step history of the original project; you don't need them.

begin;

-- Supabase keeps accounts in auth.users, which the app can't read.
-- profiles holds the public part (display name), linked 1-to-1 by id.
create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  created_at   timestamptz not null default now()
);
alter table profiles enable row level security;
create policy "Members can update their own profile"
  on profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- ---------------------------------------------------------------------------
-- Clubs. Everything belongs to one club, and only its members can see it.
-- ---------------------------------------------------------------------------

create table clubs (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(btrim(name)) between 1 and 60),
  owner_id    uuid references profiles(id) on delete set null,   -- whoever started the club
  voting_open boolean not null default true,                     -- the owner's switch for the vote page
  created_at  timestamptz not null default now()
);

create table club_members (
  club_id   uuid not null references clubs(id) on delete cascade,
  user_id   uuid not null references profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (club_id, user_id)
);
create index club_members_user on club_members (user_id);

-- One code per club. In its own table because only the owner may see it.
create table club_invites (
  club_id uuid primary key references clubs(id) on delete cascade,
  code    text not null unique
);

alter table clubs        enable row level security;
alter table club_members enable row level security;
alter table club_invites enable row level security;

-- Questions the security rules below ask. `security definer` lets them look at club_members
-- without setting off club_members' own rules (which would go round in circles).
create function my_club_ids() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select club_id from public.club_members where user_id = auth.uid()
$$;

create function owns_club(club uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.clubs where id = club and owner_id = auth.uid())
$$;

create function shares_club_with(other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.club_members me join public.club_members them using (club_id)
    where me.user_id = auth.uid() and them.user_id = other)
$$;

create function voting_is_open(club uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.clubs where id = club and voting_open)
$$;

create policy "Members can see their clubs"
  on clubs for select to authenticated using (id in (select my_club_ids()));
create policy "Owners can rename their club and switch voting on or off"
  on clubs for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "Members can see who is in their clubs"
  on club_members for select to authenticated using (club_id in (select my_club_ids()));
create policy "Owners can see their club's invite code"
  on club_invites for select to authenticated using (owns_club(club_id));
-- No insert or delete rules: joining and creating only happen through the functions below.

-- ---------------------------------------------------------------------------
-- Channels, blocks, and which blocks are in which channels
-- ---------------------------------------------------------------------------

create table channels (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  kind        text not null,
  created_at  timestamptz not null default now(),
  created_by  uuid references profiles(id) on delete set null default auth.uid(),
  club_id     uuid not null references clubs(id) on delete cascade,
  scene       text,   -- books only: which pixel-art background (see src/scenes); null = the default one
  book_id     uuid,   -- themes only: the book channel it belongs to
  constraint channels_kind_check check (kind in ('book', 'theme', 'intro')),
  constraint channels_theme_has_book check ((kind = 'theme') = (book_id is not null)),
  constraint channels_id_club unique (id, club_id),
  constraint channels_book_same_club foreign key (book_id, club_id) references channels (id, club_id)
);

create table blocks (
  id         uuid primary key default gen_random_uuid(),
  type       text not null check (type in ('text', 'quote', 'link')),
  content    text not null,
  title      text,
  url        text,
  source     text,
  author_id  uuid not null default auth.uid() references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  club_id    uuid not null references clubs(id) on delete cascade
);

-- Many-to-many: one row per "this block is in this channel".
create table block_channels (
  block_id   uuid not null references blocks(id) on delete cascade,
  channel_id uuid not null references channels(id) on delete cascade,
  primary key (block_id, channel_id)
);

-- "This block led to that block."
create table block_links (
  from_block uuid not null references blocks(id) on delete cascade,
  to_block   uuid not null references blocks(id) on delete cascade,
  created_by uuid not null default auth.uid() references profiles(id) on delete cascade,
  primary key (from_block, to_block),
  check (from_block <> to_block)
);

-- Each member's own canvas layouts. canvas = 'club' for the whole club, or a channel's id.
create table node_positions (
  user_id uuid not null default auth.uid() references profiles(id) on delete cascade,
  node_id uuid not null,
  x       double precision not null,
  y       double precision not null,
  canvas  text not null default 'club',
  primary key (user_id, canvas, node_id)
);

alter table channels       enable row level security;
alter table blocks         enable row level security;
alter table block_channels enable row level security;
alter table block_links    enable row level security;
alter table node_positions enable row level security;

create policy "Members can do anything, but only with their own rows"
  on node_positions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Starting and joining clubs
-- ---------------------------------------------------------------------------

create function create_club(club_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  new_club uuid;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if (select count(*) from public.clubs where owner_id = auth.uid()) >= 5 then
    raise exception 'you can run up to 5 clubs';
  end if;
  insert into public.clubs (name, owner_id) values (btrim(club_name), auth.uid()) returning id into new_club;
  insert into public.club_members (club_id, user_id) values (new_club, auth.uid());
  insert into public.club_invites (club_id, code)
    values (new_club, upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)));
  insert into public.channels (club_id, title, description, kind, created_by)
    values (new_club, 'introduction', 'start here.', 'intro', auth.uid());
  return new_club;
end;
$$;

create function join_club(invite text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  found_club uuid;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  select club_id into found_club from public.club_invites where code = btrim(invite);
  if found_club is null then raise exception 'invalid invite code...'; end if;
  insert into public.club_members (club_id, user_id) values (found_club, auth.uid()) on conflict do nothing;
  return found_club;
end;
$$;

-- Swap the invite code for a fresh one, e.g. if the old one got around.
create function new_invite_code(club uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  fresh text := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
begin
  if not public.owns_club(club) then raise exception 'only the club''s owner can do that'; end if;
  update public.club_invites set code = fresh where club_id = club;
  return fresh;
end;
$$;

-- Delete a club you started, and everything in it: channels, blocks, notes, hours and votes go
-- with it (on delete cascade). There's no undo, so it asks for the club's name as well.
create function delete_club(club uuid, confirm_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_club(club) then raise exception 'only the club''s owner can do that'; end if;
  if not exists (select 1 from public.clubs
    where id = club and lower(btrim(name)) = lower(btrim(confirm_name))) then
    raise exception 'that isn''t the club''s name';
  end if;
  -- Canvas layouts aren't tied to the club by a foreign key, so they're cleared by hand.
  delete from public.node_positions where node_id in (
    select id from public.channels where club_id = club
    union all select id from public.blocks where club_id = club);
  delete from public.clubs where id = club;
end;
$$;

-- When someone signs up, create their profile. With an invite code they join that club at once
-- (a wrong code cancels the sign-up); without one they can start a club of their own.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  invite text := btrim(coalesce(new.raw_user_meta_data ->> 'invite_code', ''));
  found_club uuid;
begin
  if invite <> '' then
    select club_id into found_club from public.club_invites where code = invite;
    if found_club is null then raise exception 'invalid invite code...'; end if;
  end if;
  insert into public.profiles (id, display_name) values (new.id, split_part(new.email, '@', 1));
  if found_club is not null then
    insert into public.club_members (club_id, user_id) values (found_club, new.id);
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Security rules for channels, blocks and links
-- ---------------------------------------------------------------------------

create policy "Members can read profiles of people in their clubs"
  on profiles for select to authenticated
  using (id = auth.uid() or shares_club_with(id));

-- channels
create policy "Members can read their clubs' channels"
  on channels for select to authenticated
  using (club_id in (select my_club_ids()));
create policy "Members can add channels to their clubs; only the owner makes intro channels"
  on channels for insert to authenticated
  with check (created_by = auth.uid() and club_id in (select my_club_ids()) and (kind <> 'intro' or owns_club(club_id)));
create policy "Members can edit channels they made"
  on channels for update to authenticated
  using (created_by = auth.uid() and club_id in (select my_club_ids()))
  with check (created_by = auth.uid() and (kind <> 'intro' or owns_club(club_id)));
create policy "Members can delete empty channels they made"
  on channels for delete to authenticated
  using (created_by = auth.uid() and club_id in (select my_club_ids())
    and not exists (select 1 from block_channels where block_channels.channel_id = channels.id));

-- A theme must point at a book, and a book that themes point at must stay a book.
create function check_channel_book() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.kind = 'theme' and not exists (
    select 1 from public.channels where id = new.book_id and kind = 'book') then
    raise exception 'a theme needs a book';
  end if;
  if tg_op = 'UPDATE' and new.kind <> 'book' and exists (
    select 1 from public.channels where book_id = new.id) then
    raise exception 'themes are using this book, so it has to stay a book';
  end if;
  return new;
end;
$$;
create trigger channel_book_check before insert or update of kind, book_id on channels
  for each row execute function check_channel_book();

-- blocks
create policy "Members can read their clubs' blocks"
  on blocks for select to authenticated
  using (club_id in (select my_club_ids()));
create policy "Members can add blocks to their clubs, as themselves"
  on blocks for insert to authenticated
  with check (author_id = auth.uid() and club_id in (select my_club_ids()));
create policy "Members can edit only their own blocks"
  on blocks for update to authenticated
  using (author_id = auth.uid() and club_id in (select my_club_ids())) with check (author_id = auth.uid());
create policy "Members can delete only their own blocks"
  on blocks for delete to authenticated
  using (author_id = auth.uid());

-- which blocks are in which channels
create policy "Members can read their clubs' connections"
  on block_channels for select to authenticated
  using (exists (select 1 from blocks where blocks.id = block_id));
create policy "Members can put their own block in a channel; the intro is the owner's"
  on block_channels for insert to authenticated
  with check (exists (
    select 1 from blocks b join channels c on c.club_id = b.club_id
    where b.id = block_channels.block_id and c.id = block_channels.channel_id
      and b.author_id = auth.uid() and (c.kind <> 'intro' or owns_club(c.club_id))));
create policy "Members can take their own block out of a channel"
  on block_channels for delete to authenticated
  using (exists (select 1 from blocks where blocks.id = block_id and blocks.author_id = auth.uid()));

-- links between blocks
create function in_intro(block uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.block_channels bc join public.channels c on c.id = bc.channel_id
    where bc.block_id = block and c.kind = 'intro')
$$;
create policy "Members can see their clubs' links"
  on block_links for select to authenticated
  using (exists (select 1 from blocks where blocks.id = from_block));
create policy "Members can link two blocks in their club, except inside the intro"
  on block_links for insert to authenticated
  with check (created_by = auth.uid() and exists (
    select 1 from blocks a join blocks b on a.club_id = b.club_id
    where a.id = from_block and b.id = to_block
      and (owns_club(a.club_id) or not (in_intro(a.id) and in_intro(b.id)))));
create policy "Members can remove a link only if they drew it"
  on block_links for delete to authenticated
  using (created_by = auth.uid());

-- ---------------------------------------------------------------------------
-- Comments on blocks. No editing: delete it and write a new one.
-- ---------------------------------------------------------------------------

create table comments (
  id         uuid primary key default gen_random_uuid(),
  block_id   uuid not null references blocks(id) on delete cascade,
  author_id  uuid not null default auth.uid() references profiles(id) on delete cascade,
  body       text not null check (length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index comments_block on comments (block_id, created_at);
alter table comments enable row level security;
create policy "Members can read comments on blocks they can see"
  on comments for select to authenticated
  using (exists (select 1 from blocks where blocks.id = block_id));
create policy "Members can comment on blocks they can see, as themselves"
  on comments for insert to authenticated
  with check (author_id = auth.uid() and exists (select 1 from blocks where blocks.id = block_id));
create policy "Members can delete only their own comments"
  on comments for delete to authenticated
  using (author_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Notebook: private notes. No channel = the scratchpad.
-- ---------------------------------------------------------------------------

create table notes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references profiles(id) on delete cascade,
  club_id    uuid not null references clubs(id) on delete cascade,
  channel_id uuid references channels(id) on delete set null,
  title      text not null default '',
  body       text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index notes_owner on notes (user_id, club_id);
alter table notes enable row level security;
create policy "Only you can see and change your notes"
  on notes for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and club_id in (select my_club_ids())
    and (channel_id is null or exists (
      select 1 from channels where channels.id = channel_id and channels.club_id = notes.club_id)));

-- ---------------------------------------------------------------------------
-- Meetings: one row per hour that a member can make. Stored as a moment in time, so members
-- in different time zones each see it in their own.
-- ---------------------------------------------------------------------------

create table availability (
  club_id uuid not null references clubs(id) on delete cascade,
  user_id uuid not null default auth.uid() references profiles(id) on delete cascade,
  slot    timestamptz not null,
  primary key (club_id, slot, user_id)
);
alter table availability enable row level security;
create policy "Members can see when their club is free"
  on availability for select to authenticated using (club_id in (select my_club_ids()));
create policy "Members can mark their own hours"
  on availability for insert to authenticated
  with check (user_id = auth.uid() and club_id in (select my_club_ids()));
create policy "Members can clear their own hours"
  on availability for delete to authenticated using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Votes: tick up to 2 books you'd like to read. Only while voting is open.
-- ---------------------------------------------------------------------------

create table votes (
  club_id    uuid not null references clubs(id) on delete cascade,
  channel_id uuid not null,
  user_id    uuid not null default auth.uid() references profiles(id) on delete cascade,
  primary key (channel_id, user_id),
  foreign key (channel_id, club_id) references channels (id, club_id) on delete cascade
);
alter table votes enable row level security;
create policy "Members can see their club's votes"
  on votes for select to authenticated using (club_id in (select my_club_ids()));
create policy "Members can vote for a book while voting is open"
  on votes for insert to authenticated
  with check (user_id = auth.uid() and club_id in (select my_club_ids()) and voting_is_open(club_id)
    and exists (select 1 from channels where channels.id = channel_id and channels.kind = 'book'));
create policy "Members can take back their vote while voting is open"
  on votes for delete to authenticated using (user_id = auth.uid() and voting_is_open(club_id));

-- The app counts too (VOTES_EACH in src/components/VotePage.tsx); this makes sure of it, whatever
-- app someone uses. The lock makes two votes sent at the same moment wait for each other.
create function limit_votes() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.club_id::text || new.user_id::text, 0));
  if (select count(*) from public.votes v join public.channels c on c.id = v.channel_id
      where v.club_id = new.club_id and v.user_id = new.user_id and c.kind = 'book') >= 2 then
    raise exception 'you''ve used both your votes. take one back to change your mind.';
  end if;
  return new;
end;
$$;
revoke execute on function limit_votes() from public, anon;
create trigger votes_limit before insert on votes for each row execute function limit_votes();

-- ---------------------------------------------------------------------------
-- Which columns the app may change at all. (Row rules can't stop someone moving a block to
-- another club by editing its club_id; leaving the column out here does.)
-- ---------------------------------------------------------------------------

grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on all tables in schema public from anon;
revoke update on clubs, channels, blocks, comments, notes, profiles from authenticated;
grant update (name, voting_open) on clubs to authenticated;
grant update (title, description, kind, book_id, scene) on channels to authenticated;
grant update (type, content, title, url, source) on blocks to authenticated;
grant update (channel_id, title, body, updated_at) on notes to authenticated;
grant update (display_name) on profiles to authenticated;

revoke execute on function create_club(text), join_club(text), new_invite_code(uuid), delete_club(uuid, text), my_club_ids(),
  owns_club(uuid), shares_club_with(uuid), voting_is_open(uuid), in_intro(uuid) from public, anon;
grant execute on function create_club(text), join_club(text), new_invite_code(uuid), delete_club(uuid, text), my_club_ids(),
  owns_club(uuid), shares_club_with(uuid), voting_is_open(uuid), in_intro(uuid) to authenticated;

commit;
