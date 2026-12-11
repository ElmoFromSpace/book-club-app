-- Milestone 4, part 2a: blocks belong to real members.
-- Run this together with 004_policies.sql (this file first).

-- 1. New column linking each block to the member who posted it.
--    `default auth.uid()` fills it in automatically with whoever inserts the row,
--    so the app never has to send it (and can't fake someone else's).
alter table blocks
  add column author_id uuid references profiles(id) on delete cascade default auth.uid();

-- 2. The sample blocks were made before anyone had an account.
--    Give them all to the first member who signed up (you).
update blocks
set author_id = (select id from profiles order by created_at limit 1)
where author_id is null;

-- 3. Now every block has an author, so make it required, and drop the old text column.
alter table blocks alter column author_id set not null;
alter table blocks drop column author;

-- 4. Remove the temporary "anyone can read" rules from policies.sql.
--    004_policies.sql replaces them with members-only rules.
drop policy "Anyone can read channels"       on channels;
drop policy "Anyone can read blocks"         on blocks;
drop policy "Anyone can read block_channels" on block_channels;
