-- Milestone 4, part 2b: members-only security rules.
-- Run this right after 003_authors.sql.
--
-- How a policy works:
--   create policy "Name shown in the dashboard"
--     on TABLE for ACTION to authenticated     -- ACTION: select, insert, update or delete
--     using (CONDITION)                        -- which EXISTING rows this applies to
--     with check (CONDITION);                  -- what NEW or CHANGED rows must look like
--
--   select and delete only need `using`. insert only needs `with check`. update needs both.
--   `to authenticated` means signed-in members only; signed-out requests match no policy and get nothing.
--   auth.uid() is the ID of the member making the request.
--
-- Example, done for you: every member can read every channel.
-- (Nobody can create or change channels from the app yet; we'll add that later.)

create policy "Members can read channels"
  on channels for select to authenticated
  using (true);


-- YOUR TURN.
--
-- blocks: four policies
--   1. Members can read all blocks.
--   2. Members can add blocks, but only as themselves.          (the new row's author_id must be auth.uid())
--   3. Members can edit only their own blocks.                   (both `using` and `with check`, same condition)
--   4. Members can delete only their own blocks.
--
-- block_channels: three policies
--   5. Members can read all of them.
--   6. Members can put a block into a channel only if it's THEIR block.
--   7. Members can take a block out of a channel only if it's THEIR block.
--
--   For 6 and 7, block_channels has no author_id column, so you have to look up the block.
--   SQL's `exists` does that. It's true if the subquery returns at least one row:
--
--     exists (
--       select 1 from blocks
--       where blocks.id = block_channels.block_id
--         and blocks.author_id = auth.uid()
--     )
--
--   That whole expression is your CONDITION. (Policy 6 is an insert, so it goes in `with check`.)
--
-- Quick test once it's run: 7 policies here, plus the channels one above, should show up
-- under Authentication -> Policies.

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

create policy "Members can put a block into a channel only if it's THEIR block"
	on block_channels for insert to authenticated
	with check (exists (
		select 1 from blocks
        where blocks.id = block_channels.block_id
			and blocks.author_id = auth.uid()
	));
    
create policy "Members can take a block out of a channel only if it's THEIR block"
	on block_channels for delete to authenticated
	using (exists (
		select 1 from blocks
        where blocks.id = block_channels.block_id
			and blocks.author_id = auth.uid()
	));
