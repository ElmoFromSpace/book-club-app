-- Clubs, notebooks, meetings and voting.
--
-- !! This starts by DELETING every channel and block. That was wanted here: the test content
-- !! was cleared before the club's first meeting. Never run it on a project you want to keep.
-- (New project? Use setup.sql instead.)

begin;

delete from channels;
delete from blocks;          -- connections and links go with them
delete from node_positions;  -- layouts of boxes that no longer exist

-- The old "any member can see everything" rules make way for "only your own clubs".
do $$
declare
  p record;
begin
  for p in select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('profiles', 'channels', 'blocks', 'block_channels', 'block_links')
      and policyname <> 'Members can update their own profile'
  loop
    execute format('drop policy %I on %I', p.policyname, p.tablename);
  end loop;
end;
$$;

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

alter table channels
  drop constraint channels_kind_check,
  add column club_id uuid not null references clubs(id) on delete cascade,
  add column scene text,     -- books only: which pixel-art background; null = the default one
  add column book_id uuid,   -- themes only: the book channel it belongs to
  add constraint channels_kind_check check (kind in ('book', 'theme', 'intro')),
  add constraint channels_theme_has_book check ((kind = 'theme') = (book_id is not null)),
  add constraint channels_id_club unique (id, club_id),
  add constraint channels_book_same_club foreign key (book_id, club_id) references channels (id, club_id);

alter table blocks add column club_id uuid not null references clubs(id) on delete cascade;

-- canvas = 'club' for the whole club, or a channel's id
alter table node_positions
  add column canvas text not null default 'club',
  drop constraint node_positions_pkey,
  add primary key (user_id, canvas, node_id);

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
-- Votes: tick as many books as you'd like to read. Only while voting is open.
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

-- ---------------------------------------------------------------------------
-- Which columns the app may change at all. (Row rules can't stop someone moving a block to
-- another club by editing its club_id; leaving the column out here does.)
-- ---------------------------------------------------------------------------

grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on all tables in schema public from anon;
revoke update on clubs, channels, blocks, notes, profiles from authenticated;
grant update (name, voting_open) on clubs to authenticated;
grant update (title, description, kind, book_id, scene) on channels to authenticated;
grant update (type, content, title, url, source) on blocks to authenticated;
grant update (channel_id, title, body, updated_at) on notes to authenticated;
grant update (display_name) on profiles to authenticated;

revoke execute on function create_club(text), join_club(text), new_invite_code(uuid), my_club_ids(),
  owns_club(uuid), shares_club_with(uuid), voting_is_open(uuid), in_intro(uuid) from public, anon;
grant execute on function create_club(text), join_club(text), new_invite_code(uuid), my_club_ids(),
  owns_club(uuid), shares_club_with(uuid), voting_is_open(uuid), in_intro(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- The existing club: owned by the first member, with everyone in it and the same invite code.
-- ---------------------------------------------------------------------------

insert into clubs (name, owner_id)
  select 'Winter Book Club', id from profiles order by created_at limit 1;
insert into club_members (club_id, user_id) select clubs.id, profiles.id from clubs, profiles;
insert into club_invites (club_id, code)
  select clubs.id, invite_codes.code from clubs, invite_codes order by invite_codes.created_at limit 1;
drop table invite_codes;

insert into channels (club_id, created_by, title, description, kind, scene, created_at)
  select clubs.id, clubs.owner_id, v.title, v.description, v.kind, v.scene, now() + v.n * interval '1 second'
  from clubs, (values
    (0,  'introduction', 'start here.', 'intro', null),
    (1,  'Brave New World', 'Aldous Huxley', 'book', 'brave-new-world'),
    (2,  'To Live', 'Yu Hua', 'book', 'to-live'),
    (3,  'Chip War', 'Chris Miller', 'book', 'chip-war'),
    (4,  'Crime and Punishment', 'Fyodor Dostoyevsky', 'book', 'crime-and-punishment'),
    (5,  'The Brothers Karamazov', 'Fyodor Dostoyevsky', 'book', 'brothers-karamazov'),
    (6,  'Steppenwolf', 'Hermann Hesse', 'book', 'steppenwolf'),
    (7,  'The Creative Act', 'Rick Rubin', 'book', 'creative-act'),
    (8,  'The Revolt of the Public', 'Martin Gurri', 'book', 'revolt-of-the-public'),
    (9,  'Where Is My Flying Car?', 'J. Storrs Hall', 'book', 'flying-car'),
    (10, 'The Sovereign Individual', 'James Dale Davidson and William Rees-Mogg', 'book', 'sovereign-individual'),
    (11, 'The Dream Machine', 'M. Mitchell Waldrop', 'book', 'dream-machine'),
    (12, 'The Innovator''s Dilemma', 'Clayton M. Christensen', 'book', 'innovators-dilemma'),
    (13, 'Poor Charlie''s Almanack', 'Charles T. Munger', 'book', 'poor-charlies-almanack')
  ) as v (n, title, description, kind, scene);

commit;
