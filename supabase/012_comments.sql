-- Comments on blocks. Run once on a project that already has 011_vote_limit.sql.

begin;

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

-- No editing: delete it and write a new one.
revoke all on comments from anon;
revoke update on comments from authenticated;
grant select, insert, delete on comments to authenticated;

commit;
